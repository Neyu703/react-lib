import { act, fireEvent, render, screen } from "@testing-library/react";
import draco3d from "draco3dgltf";
import { MeshoptEncoder } from "meshoptimizer/encoder";
import { MeshoptDecoder } from "meshoptimizer/decoder";
import { describe, expect, it, vi } from "vitest";

import { type DracoModule, loadGltf, ModelViewer, parseGltf, UnsupportedModelError } from "../fx/index.js";
import { reduce, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

const TYPES = { 1: "SCALAR", 2: "VEC2", 3: "VEC3", 4: "VEC4", 16: "MAT4" } as const;
const ARRAYS = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array } as const;

const uri = (bytes: Uint8Array): string => `data:application/octet-stream;base64,${btoa(String.fromCharCode(...bytes))}`;

/** Collects accessors, each in a buffer and view of its own. */
const builder = () => {
  const buffers: { uri?: string; byteLength?: number }[] = [];
  const bufferViews: Record<string, unknown>[] = [];
  const accessors: Record<string, unknown>[] = [];
  const view = (bytes: Uint8Array): number => {
    buffers.push({ uri: uri(bytes) });
    bufferViews.push({ buffer: buffers.length - 1, byteLength: bytes.length });
    return bufferViews.length - 1;
  };
  const add = (values: number[], width: keyof typeof TYPES = 1, componentType: keyof typeof ARRAYS = 5126, extra: object = {}): number => {
    const bytes = new Uint8Array(new ARRAYS[componentType](values).buffer);
    accessors.push({ bufferView: view(bytes), componentType, count: values.length / width, type: TYPES[width], ...extra });
    return accessors.length - 1;
  };
  return { buffers, bufferViews, accessors, view, add };
};

const TRIANGLE = [0, 0, 0, 1, 0, 0, 0, 1, 0];

/** One triangle in one node; `extra` replaces parts of the document. */
const triangle = (extra: (b: ReturnType<typeof builder>) => Record<string, unknown> = () => ({}), attributes: Record<string, number> = {}) => {
  const b = builder();
  const position = b.add(TRIANGLE, 3);
  const json = {
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: position, ...attributes } }] }],
    buffers: b.buffers,
    bufferViews: b.bufferViews,
    accessors: b.accessors,
    ...extra(b),
  };
  return JSON.stringify(json);
};

/** A triangle whose node moves along x in one animation per interpolation. */
const moving = () =>
  triangle((b) => {
    const times = b.add([1, 2]);
    const linear = b.add([0, 0, 0, 2, 0, 0], 3);
    const cubic = b.add([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0], 3);
    const turn = b.add([0, 0, 0, 1, 0, 0, 1, 0], 4);
    const near = b.add([0, 0, 0, 1, 0, 0, 0.001, 1], 4);
    const long = b.add([0, 0, 0, 1, 0, 0, -0.707, -0.707], 4);
    const spline = b.add([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 4);
    const animation = (output: number, path: string, interpolation?: string, name?: string) => ({
      name,
      channels: [{ sampler: 0, target: { node: 0, path } }],
      samplers: [{ input: times, output, ...(interpolation && { interpolation }) }],
    });
    return {
      animations: [
        animation(linear, "translation", undefined, "Slide"),
        animation(linear, "translation", "STEP", "Jump"),
        animation(cubic, "translation", "CUBICSPLINE"),
        animation(turn, "rotation"),
        animation(near, "rotation"),
        animation(long, "rotation"),
        animation(spline, "rotation", "CUBICSPLINE"),
        { channels: [{ sampler: 0, target: { path: "pointer" } }], samplers: [] },
      ],
    };
  });

const fakeContext = () => {
  const names = ["setTransform", "clearRect", "beginPath", "lineTo", "closePath", "fill", "save", "restore", "clip", "transform", "drawImage"];
  const context = { ...Object.fromEntries(names.map((name) => [name, vi.fn()])), fillStyle: "" };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as never);
  return context as unknown as Record<string, ReturnType<typeof vi.fn>>;
};

describe("glTF animations", () => {
  const mesh = parseGltf(moving());
  const x = (clip: number, time: number): number => mesh.pose!(clip, time)[0]![0];

  it("names them and measures their length", () => {
    expect(mesh.animations!.slice(0, 3)).toEqual([
      { name: "Slide", duration: 2 },
      { name: "Jump", duration: 2 },
      { name: "3", duration: 2 },
    ]);
    expect(mesh.animations!.at(-1)).toEqual({ name: "8", duration: 0 });
    expect(mesh.pose!(7, 0)).toEqual(mesh.points);
  });

  it("moves points in a straight line, in steps and along a curve", () => {
    expect([x(0, 0), x(0, 1), x(0, 1.5), x(0, 9)]).toEqual([0, 0, 1, 2]);
    expect([x(1, 1.9), x(1, 2)]).toEqual([0, 2]);
    expect(x(2, 1.25)).toBeCloseTo(0.3125);
  });

  it("turns the shortest way, also between almost equal rotations", () => {
    const corner = (clip: number, time: number) => mesh.pose!(clip, time)[1]!;
    expect(corner(3, 1.5)[1]).toBeCloseTo(1);
    expect(corner(4, 1.5)[0]).toBeCloseTo(1);
    expect(corner(5, 2)[0]).toBeCloseTo(0);
    expect(Math.abs(corner(5, 1.5)[0])).toBeCloseTo(Math.SQRT1_2);
    // A curve through nothing but zeros has no direction and leaves the rotation out
    expect(corner(6, 1.5)).toEqual([1, 0, 0]);
  });

  it("bends a skinned triangle with its bones", () => {
    const json = triangle(
      (b) => {
        const matrices = b.add([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -1, 0, 0, 1], 16);
        return {
          nodes: [{ mesh: 0, skin: 0, translation: [9, 9, 9] }, { translation: [0, 0, 1] }, { translation: [3, 0, 0] }],
          scenes: [{ nodes: [0, 1, 2] }],
          skins: [{ joints: [1, 2], inverseBindMatrices: matrices }],
        };
      },
      { JOINTS_0: 1, WEIGHTS_0: 2 },
    );
    const parsed = JSON.parse(json) as { buffers: object[]; bufferViews: object[]; accessors: object[] };
    const b = builder();
    const joints = [0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0];
    const weights = [255, 0, 0, 0, 51, 204, 0, 0, 0, 0, 0, 0];
    b.add(joints, 4, 5121);
    b.add(weights, 4, 5121, { normalized: true });
    const views = parsed.bufferViews.length;
    const buffers = parsed.buffers.length;
    parsed.buffers.push(...b.buffers);
    parsed.bufferViews.push(...b.bufferViews.map((view) => ({ ...view, buffer: (view.buffer as number) + buffers })));
    // The attributes name accessors 1 and 2, the matrices move behind them
    parsed.accessors.splice(1, 0, ...b.accessors.map((accessor) => ({ ...accessor, bufferView: (accessor.bufferView as number) + views })));
    const skinned = JSON.parse(JSON.stringify(parsed)) as { skins: { inverseBindMatrices?: number }[] };
    skinned.skins[0]!.inverseBindMatrices = 3;
    const posed = parseGltf(JSON.stringify(skinned));
    expect(posed.points[0]).toEqual([0, 0, 1]);
    expect(posed.points[1]![0]).toBeCloseTo(1 + 0.2 * 0 + 0.8 * 2);
    // No weight at all leaves the point at the origin
    expect(posed.points[2]).toEqual([0, 0, 0]);
    delete skinned.skins[0]!.inverseBindMatrices;
    expect(parseGltf(JSON.stringify(skinned)).points[0]).toEqual([0, 0, 1]);
  });

  it("blends morph targets by the weights of the animation, the node or the mesh", () => {
    const morph = (node: object, mesh: object, cubic = false) =>
      triangle((b) => {
        const delta = b.add([0, 0, 1, 0, 0, 1, 0, 0, 1], 3);
        const times = b.add([0, 1]);
        const output = cubic ? b.add([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0]) : b.add([0, 0, 1, 1]);
        return {
          nodes: [{ mesh: 0, ...node }],
          meshes: [{ primitives: [{ attributes: { POSITION: 0 }, targets: [{ POSITION: delta }, { NORMAL: delta }] }], ...mesh }],
          animations: [{ channels: [{ sampler: 0, target: { node: 0, path: "weights" } }], samplers: [{ input: times, output, ...(cubic && { interpolation: "CUBICSPLINE" }) }] }],
        };
      });
    const plain = parseGltf(morph({}, {}));
    expect(plain.points[0]![2]).toBe(0);
    expect(plain.pose!(0, 1)[0]![2]).toBe(1);
    expect(parseGltf(morph({ weights: [0.5] }, { weights: [0.25] })).points[0]![2]).toBe(0.5);
    expect(parseGltf(morph({}, { weights: [0.25] })).points[0]![2]).toBe(0.25);
    expect(parseGltf(morph({}, {}, true)).pose!(0, 1)[0]![2]).toBe(1);
  });
});

describe("glTF data", () => {
  it("reads sparse and normalised accessors", () => {
    const json = triangle((b) => {
      const indices = b.view(new Uint8Array([1]));
      const values = b.view(new Uint8Array(new Float32Array([5, 0, 0]).buffer));
      const sparse = { count: 1, indices: { bufferView: indices, componentType: 5121 }, values: { bufferView: values } };
      b.accessors.push({ componentType: 5126, count: 3, type: "VEC3", sparse });
      b.accessors.push({ ...b.accessors[0], sparse });
      const signed = b.add([127, -128, 0, 0, 0, 0, 0, 0, 0], 3, 5120, { normalized: true });
      b.add([32767, 0, 0, 0, 0, 0, 0, 0, 0], 3, 5122, { normalized: true });
      return { meshes: [{ primitives: [1, 2, signed, signed + 1].map((POSITION) => ({ attributes: { POSITION } })) }] };
    });
    const { points } = parseGltf(json);
    expect(points.slice(0, 3)).toEqual([[0, 0, 0], [5, 0, 0], [0, 0, 0]]);
    expect(points[4]).toEqual([5, 0, 0]);
    expect(points[5]).toEqual([0, 1, 0]);
    expect(points[6]).toEqual([1, -1, 0]);
    expect(points[9]).toEqual([1, 0, 0]);
  });

  it("reads quantised texture coordinates with their transform, WebP textures and textures without a picture", () => {
    const json = triangle((b) => {
      const uv = b.add([1, 0, 0, 1, 1, 1], 2, 5123);
      const transform = { KHR_texture_transform: { offset: [0.5, 0], scale: [2, 3], rotation: 0, texCoord: 1 } };
      return {
        extensionsUsed: ["KHR_mesh_quantization"],
        meshes: [{ primitives: [0, 1, 2].map((material) => ({ attributes: { POSITION: 0, TEXCOORD_1: uv, TEXCOORD_0: uv }, material })) }],
        materials: [
          { pbrMetallicRoughness: { baseColorTexture: { index: 0, extensions: transform } } },
          { pbrMetallicRoughness: { baseColorTexture: { index: 1, texCoord: 1 } } },
          {},
        ],
        textures: [{ source: 0, extensions: { EXT_texture_webp: { source: 1 } } }, {}],
        images: [{ uri: "data:image/png;base64,AAAA" }, { uri: "data:image/webp;base64,BBBB" }],
      };
    });
    const mesh = parseGltf(json);
    expect(mesh.uvs![0]).toEqual([2.5, 0]);
    expect(mesh.faceTextures).toEqual(["data:image/webp;base64,BBBB", undefined, undefined]);
    expect(mesh.faceColours).toEqual(["rgb(255, 255, 255)", "rgb(255, 255, 255)", undefined]);
  });

  it("refuses what it cannot show", () => {
    expect(() => parseGltf(JSON.stringify({ extensionsRequired: ["KHR_materials_unlit", "KHR_texture_basisu"] }))).toThrow("KHR_texture_basisu is not supported");
    expect(() => parseGltf(JSON.stringify({ buffers: [{ uri: "model.bin" }] }))).toThrow(UnsupportedModelError);
    expect(parseGltf(JSON.stringify({ buffers: [{}, {}] })).faces).toHaveLength(0);
  });
});

/** The triangle with its positions packed by meshopt; the accessor's own buffer is an empty placeholder. */
const meshopt = async (name = "EXT_meshopt_compression"): Promise<string> => {
  await MeshoptEncoder.ready;
  const packed = MeshoptEncoder.encodeGltfBuffer(new Uint8Array(new Float32Array(TRIANGLE).buffer), 3, 12, "ATTRIBUTES");
  return JSON.stringify({
    extensionsUsed: [name],
    extensionsRequired: [name],
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    buffers: [{ uri: uri(packed) }, { byteLength: 36 }],
    bufferViews: [
      { buffer: 1, byteLength: 36, extensions: { [name]: { buffer: 0, byteLength: packed.length, byteStride: 12, count: 3, mode: "ATTRIBUTES" } } },
      { buffer: 1, byteLength: 0 },
    ],
    accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: "VEC3" }],
  });
};

/** The triangle packed by Draco. */
const draco = async (): Promise<string> => {
  const encoder = await draco3d.createEncoderModule({});
  const builder3d = new encoder.MeshBuilder();
  const mesh = new encoder.Mesh();
  builder3d.AddFacesToMesh(mesh, 1, new Uint32Array([0, 1, 2]));
  const id = builder3d.AddFloatAttributeToMesh(mesh, encoder.POSITION, 3, 3, new Float32Array(TRIANGLE));
  const output = new encoder.DracoInt8Array();
  const length = new encoder.Encoder().EncodeMeshToDracoBuffer(mesh, output);
  const bytes = Uint8Array.from({ length }, (_, at) => output.GetValue(at));
  return JSON.stringify({
    extensionsRequired: ["KHR_draco_mesh_compression"],
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1, extensions: { KHR_draco_mesh_compression: { bufferView: 0, attributes: { POSITION: id } } } }, { attributes: { POSITION: 0 }, mode: 1 }] }],
    buffers: [{ uri: uri(bytes) }],
    bufferViews: [{ buffer: 0, byteLength: length }],
    accessors: [
      { componentType: 5126, count: 3, type: "VEC3" },
      { componentType: 5123, count: 3, type: "SCALAR" },
    ],
  });
};

const decoders = {
  meshopt: async () => MeshoptDecoder,
  draco: async () => (await draco3d.createDecoderModule({})) as unknown as DracoModule,
};

describe("compressed glTF", () => {
  it("reads meshopt and Draco files with the decoders given", async () => {
    for (const json of [await meshopt(), await meshopt("KHR_meshopt_compression"), await draco()]) {
      const mesh = await loadGltf(json, decoders);
      expect(mesh.faces).toHaveLength(1);
      const corners = mesh.faces[0]!.map((at) => mesh.points[at]!.map((value) => Math.round(value)).join());
      expect(corners.sort()).toEqual(["0,0,0", "0,1,0", "1,0,0"]);
    }
  });

  it("reads a plain file as it is, and an animation without keys lasts no time", async () => {
    expect((await loadGltf("{}")).faces).toHaveLength(0);
    const json = triangle((b) => {
      const empty = b.add([]);
      return { animations: [{ channels: [{ sampler: 0, target: { node: 0, path: "translation" } }], samplers: [{ input: empty, output: empty }] }] };
    });
    expect(parseGltf(json).animations).toEqual([{ name: "1", duration: 0 }]);
  });

  it("names the decoder that is missing", async () => {
    await expect(loadGltf(await meshopt())).rejects.toThrow("meshopt decoder");
    await expect(loadGltf(await draco())).rejects.toThrow("draco decoder");
    const json = await draco();
    expect(() => parseGltf(json)).toThrow("loadGltf");
  });

  it("reports data that the Draco decoder cannot read", async () => {
    const module = await decoders.draco();
    const failing = (method: "DecodeBufferToMesh" | "GetTrianglesUInt32Array") => async () => {
      const Decoder = module.Decoder;
      return Object.assign(Object.create(module) as DracoModule, {
        HEAPU8: module.HEAPU8,
        Decoder: function () {
          const decoder = new Decoder();
          decoder[method] = (() => (method === "DecodeBufferToMesh" ? { ok: () => false } : false)) as never;
          return decoder;
        } as unknown as DracoModule["Decoder"],
      });
    };
    const json = await draco();
    for (const method of ["DecodeBufferToMesh", "GetTrianglesUInt32Array"] as const) {
      await expect(loadGltf(json, { draco: failing(method) })).rejects.toThrow("could not be read");
    }
  });
});

const settle = async (): Promise<void> => {
  vi.useRealTimers();
  await act(() => new Promise((resolve) => setTimeout(resolve, 30)));
};

describe("animated ModelViewer", () => {
  it("plays, pauses and switches animations", () => {
    const context = fakeContext();
    render(<ModelViewer label="Moving" model={moving()} animation="Jump" />);
    const select = screen.getByRole<HTMLSelectElement>("combobox", { name: "Animation" });
    expect(select.value).toBe("1");
    tick(100);
    fireEvent.change(select, { target: { value: "0" } });
    expect(select.value).toBe("0");
    fireEvent.click(screen.getByRole("button", { name: "Animation anhalten" }));
    context.lineTo!.mockClear();
    tick(40);
    const first = context.lineTo!.mock.calls.slice(0, 3);
    context.lineTo!.mockClear();
    tick(500);
    expect(context.lineTo!.mock.calls.slice(-3)).toEqual(first);
    expect(screen.getByRole("button", { name: "Animation abspielen" })).toBeTruthy();
  });

  it("starts still with reduced motion and moves only on request", () => {
    reduce(true);
    const context = fakeContext();
    render(<ModelViewer label="Moving" model={moving()} labels={{ play: "Play" }} />);
    context.clearRect!.mockClear();
    tick(200);
    expect(context.clearRect).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Play" }));
    tick(200);
    expect(context.clearRect).toHaveBeenCalled();
  });

  it("holds an animation that has no length", () => {
    const context = fakeContext();
    render(<ModelViewer label="Empty clip" model={moving()} animation="8" />);
    tick(100);
    expect(context.fill).toHaveBeenCalled();
  });

  it("offers no choice for a single animation", () => {
    fakeContext();
    const one = JSON.parse(moving()) as { animations: unknown[] };
    one.animations.length = 1;
    render(<ModelViewer label="One" model={JSON.stringify(one)} />);
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.getByRole("button", { name: "Animation anhalten" })).toBeTruthy();
  });

  it("shows loading until the app has the model and says when it is empty", () => {
    fakeContext();
    const { rerender } = render(<ModelViewer label="Later" model={undefined} />);
    expect(screen.getByRole("status").textContent).toBe("Modell lädt");
    rerender(<ModelViewer label="Later" model="{}" />);
    expect(screen.getByText("Das Modell enthält keine Flächen.")).toBeTruthy();
  });

  it("explains a broken and an unsupported file", () => {
    fakeContext();
    const { rerender } = render(<ModelViewer label="Bad" model="{" />);
    expect(screen.getByRole("alert").textContent).toContain("konnte nicht gelesen werden");
    // Reading the same bytes again cannot help
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<ModelViewer label="Bad" model={JSON.stringify({ extensionsRequired: ["NEW"] })} />);
    expect(screen.getByRole("alert").textContent).toContain("nicht unterstützt");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("decompresses, and tries again after the decoder failed to load", async () => {
    fakeContext();
    const json = await meshopt();
    const load = vi.fn().mockRejectedValueOnce("offline").mockImplementation(decoders.meshopt);
    render(<ModelViewer label="Packed" model={json} decoders={{ meshopt: load }} />);
    expect(screen.getByRole("status")).toBeTruthy();
    await settle();
    expect(screen.getByRole("alert").textContent).toContain("offline");
    fireEvent.click(screen.getByRole("button", { name: "Erneut versuchen" }));
    await settle();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("drops the result of a model that is gone", async () => {
    fakeContext();
    const json = await meshopt();
    const { unmount } = render(<ModelViewer label="Gone" model={json} decoders={decoders} />);
    unmount();
    await settle();
    expect(screen.queryByRole("img")).toBeNull();
  });
});
