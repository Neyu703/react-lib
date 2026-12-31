import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Carousel, FlyingPosters, Lanyard, type Mesh, ModelViewer, parseGltf, parseObj, SphereGallery } from "../fx/index.js";
import { pointer, reduce, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

const slides = Array.from({ length: 5 }, (_, at) => ({ id: `s${at}`, label: `Slide ${at}`, content: `content ${at}` }));

describe("morph carousel", () => {
  const map = (): Element => document.querySelector("feDisplacementMap")!;
  const view = (): HTMLElement => document.querySelector<HTMLElement>(".fx-carousel-view")!;

  it("warps the pixels on a change and along a drag", () => {
    const { unmount } = render(<Carousel label="Pictures" slides={slides} variant="morph" />);
    fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
    tick(320);
    expect(Number(map().getAttribute("scale"))).toBeGreaterThan(50);
    expect(view().style.filter).toContain("url(");
    tick(1000);
    expect(view().style.filter).toBe("");
    pointer(view(), "pointerdown");
    pointer(view(), "pointermove", { x: -60 });
    expect(map().getAttribute("scale")).toBe("55.0");
    pointer(view(), "pointercancel");
    expect(map().getAttribute("scale")).toBe("0.0");
    unmount();
  });

  it("stays flat with reduced motion", () => {
    reduce(true);
    render(<Carousel label="Pictures" slides={slides} variant="morph" />);
    fireEvent.click(screen.getByRole("button", { name: "Weiter" }));
    tick(320);
    expect(view().style.filter).toBe("");
  });
});

describe("coil", () => {
  it("wraps items from one end to the other and fades them there", () => {
    reduce(true);
    render(<SphereGallery label="Coil" items={slides} layout="spiral" />);
    const items = (): HTMLElement[] => screen.getAllByRole("listitem");
    const lift = (at: number): string => items()[at]!.style.getPropertyValue("--fx-lift");
    expect(lift(0)).toBe("0.0px");
    expect(lift(3)).toBe("-28.0px");
    expect(items()[2]!.style.opacity).toBe("0.5");
    fireEvent.keyDown(screen.getByRole("group"), { key: "ArrowRight" });
    expect(lift(0)).toBe("-14.0px");
    const button = screen.getByRole("button", { name: "Slide 3" });
    button.matches = () => true;
    fireEvent.focus(button);
    expect(lift(3)).toBe("0.0px");
  });
});

describe("dome", () => {
  it("turns to a focused item", () => {
    reduce(true);
    render(<SphereGallery label="Ball" items={slides} />);
    const button = screen.getByRole("button", { name: "Slide 1" });
    button.matches = () => true;
    fireEvent.focus(button);
    expect(document.querySelector<HTMLElement>(".fx-sphere ul")!.style.getPropertyValue("--fx-turn")).toBe("-72.00deg");
  });
});

describe("FlyingPosters", () => {
  const scroll = (element: HTMLElement, top: number): void => {
    element.scrollTop = top;
    fireEvent.scroll(element);
  };

  it("bends while scrolling and flattens at rest", () => {
    const { unmount } = render(<FlyingPosters label="Posters" items={slides} bend={80} />);
    const scroller = screen.getByRole("group", { name: "Posters" });
    const bend = (): number => parseFloat(scroller.style.getPropertyValue("--fx-bend"));
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    scroll(scroller, 400);
    tick(64);
    expect(bend()).toBeGreaterThan(0);
    expect(parseFloat(scroller.style.getPropertyValue("--fx-lean"))).toBeGreaterThan(0);
    scroll(scroller, 0);
    tick(64);
    tick(3000);
    expect(bend()).toBe(0);
    unmount();
  });

  it("measures a poster with a height and keeps still with reduced motion", () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(100);
    const { rerender } = render(<FlyingPosters label="Posters" items={slides} />);
    const scroller = screen.getByRole("group");
    scroll(scroller, 40);
    tick(32);
    expect(scroller.style.getPropertyValue("--fx-bend")).not.toBe("");
    reduce(true);
    rerender(<FlyingPosters label="Posters" items={slides} />);
    scroller.style.removeProperty("--fx-bend");
    scroll(scroller, 90);
    expect(scroller.style.getPropertyValue("--fx-bend")).toBe("");
  });
});

/** Positions of one triangle, its texture coordinates as bytes and its indices, one after the other. */
const binary = (): Uint8Array => {
  const bytes = new Uint8Array(52);
  bytes.set(new Uint8Array(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]).buffer), 0);
  bytes.set([0, 0, 255, 0, 0, 255], 36);
  bytes.set(new Uint8Array(new Uint16Array([0, 1, 2]).buffer), 42);
  bytes.set([1, 2, 3, 4], 48);
  return bytes;
};

const document3d = (extra: object = {}) => ({
  scenes: [{ nodes: [0] }],
  nodes: [
    { children: [1, 2, 3], translation: [0, 0, 1] },
    { mesh: 0, rotation: [0, 0, 0, 1], scale: [2, 2, 2] },
    { mesh: 1, matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 5, 0, 0, 1] },
    {},
  ],
  meshes: [
    { primitives: [{ attributes: { POSITION: 0, TEXCOORD_0: 1 }, indices: 2, material: 0 }, { attributes: { POSITION: 0 }, mode: 1 }] },
    {
      primitives: [
        { attributes: { POSITION: 0 }, material: 1 },
        { attributes: { POSITION: 0 }, material: 2, mode: 4 },
        { attributes: { POSITION: 0, TEXCOORD_0: 1 }, material: 0 },
        { attributes: { POSITION: 0 }, material: 3 },
      ],
    },
  ],
  materials: [
    { pbrMetallicRoughness: { baseColorTexture: { index: 0 } } },
    { pbrMetallicRoughness: { baseColorFactor: [1, 0, 0, 1], baseColorTexture: { index: 1 } } },
    {},
    { pbrMetallicRoughness: { baseColorTexture: { index: 2 } } },
  ],
  textures: [{ source: 0 }, { source: 1 }, { source: 2 }],
  images: [{ bufferView: 3 }, { uri: "data:image/png;base64,AAAA" }, { bufferView: 3, mimeType: "image/jpeg" }],
  buffers: [{}],
  bufferViews: [
    { buffer: 0 },
    { buffer: 0, byteOffset: 36 },
    { buffer: 0, byteOffset: 42 },
    { buffer: 0, byteOffset: 48, byteLength: 4 },
  ],
  accessors: [
    { bufferView: 0, componentType: 5126, count: 3, type: "VEC3" },
    { bufferView: 1, componentType: 5121, count: 3, type: "VEC2", byteOffset: 0 },
    { bufferView: 2, componentType: 5123, count: 3, type: "SCALAR" },
  ],
  ...extra,
});

const glb = (json: object, data: Uint8Array | null): ArrayBuffer => {
  const text = new TextEncoder().encode(JSON.stringify(json));
  const length = text.length + ((4 - (text.length % 4)) % 4);
  const bytes = new Uint8Array(20 + length + (data ? 8 + data.length : 0)).fill(32);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(12, length, true);
  bytes.set(text, 20);
  if (data) {
    view.setUint32(20 + length, data.length, true);
    bytes.set(data, 28 + length);
  }
  return bytes.buffer;
};

const dataUri = (): string => `data:application/octet-stream;base64,${btoa(String.fromCharCode(...binary()))}`;

describe("glTF", () => {
  it("reads triangles with node transforms, colours and textures from a GLB", () => {
    const mesh = parseGltf(glb(document3d(), binary()));
    expect(mesh.faces).toHaveLength(5);
    expect(mesh.points[1]).toEqual([2, 0, 1]);
    expect(mesh.points[4]).toEqual([6, 0, 1]);
    expect(mesh.uvs![1]).toEqual([1, 0]);
    expect(mesh.faceUvs![1]).toBeUndefined();
    expect(mesh.faceTextures![0]).toBe("data:image/png;base64,AQIDBA==");
    expect(mesh.faceTextures![1]).toBe("data:image/png;base64,AAAA");
    expect(mesh.faceTextures![4]).toBe("data:image/jpeg;base64,AQIDBA==");
    expect(mesh.faceColours![1]).toBe("rgb(255, 0, 0)");
    expect(mesh.faceColours![2]).toBeUndefined();
  });

  it("reads JSON with embedded data, also as bytes, and refuses external files", () => {
    const json = JSON.stringify(document3d({ buffers: [{ uri: dataUri() }], scene: 0 }));
    expect(parseGltf(json).faces).toHaveLength(5);
    expect(parseGltf(new TextEncoder().encode(json).buffer).faces).toHaveLength(5);
    expect(() => parseGltf(JSON.stringify(document3d({ buffers: [{ uri: "model.bin" }] })))).toThrow("embedded");
    expect(parseGltf("{}").faces).toHaveLength(0);
    expect(parseGltf(glb({}, null)).faces).toHaveLength(0);
  });

  it("reads 32 bit indices", () => {
    const data = new Uint8Array(48);
    data.set(binary().subarray(0, 36));
    data.set(new Uint8Array(new Uint32Array([0, 1, 2]).buffer), 36);
    const mesh = parseGltf(
      glb(
        {
          scenes: [{ nodes: [0] }],
          nodes: [{ mesh: 0 }],
          meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
          buffers: [{}],
          bufferViews: [{ buffer: 0 }, { buffer: 0, byteOffset: 36 }],
          accessors: [
            { bufferView: 0, componentType: 5126, count: 3, type: "VEC3" },
            { bufferView: 1, componentType: 5125, count: 3, type: "SCALAR" },
          ],
        },
        data,
      ),
    );
    expect(mesh.faces).toEqual([[0, 1, 2]]);
  });

  it("keeps texture corners of an OBJ file only when they are complete", () => {
    const mesh = parseObj("v 0 0 0\nv 1 0 0\nv 0 1 0\nvt 0 0\nvt 1 0\nvt 0 1\nf 1/1 2/2 3/3\nf 1 2 3");
    expect(mesh.uvs![0]).toEqual([0, 1]);
    expect(mesh.faceUvs).toEqual([[0, 1, 2], undefined]);
  });
});

describe("textured ModelViewer", () => {
  const fakeContext = () => {
    const names = ["setTransform", "clearRect", "beginPath", "lineTo", "closePath", "fill", "save", "restore", "clip", "transform", "drawImage"];
    const context = { ...Object.fromEntries(names.map((name) => [name, vi.fn()])), fillStyle: "" };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as never);
    return context as Record<string, ReturnType<typeof vi.fn>>;
  };
  const images: { onload?: () => void; src: string }[] = [];
  const stubImage = (width: number): void => {
    images.length = 0;
    vi.stubGlobal(
      "Image",
      class {
        complete = true;
        width = width;
        height = width;
        src = "";
        constructor() {
          images.push(this);
        }
      },
    );
  };
  // A square facing the viewer, with one picture of its own and one face without
  const square: Mesh = {
    points: [
      [-1, -1, 0],
      [1, -1, 0],
      [1, 1, 0],
      [-1, 1, 0],
    ],
    faces: [
      [0, 1, 2, 3],
      [0, 1, 2],
      [0, 2, 3],
    ],
    uvs: [
      [0, 1],
      [1, 1],
      [1, 0],
      [0, 0],
    ],
    faceUvs: [[0, 1, 2, 3], [0, 0, 0]],
    faceTextures: ["own.png", "own.png"],
    faceColours: ["red"],
  };

  it("stretches pictures over faces and redraws when they arrive", () => {
    stubImage(8);
    const context = fakeContext();
    render(<ModelViewer label="Square" model={square} texture="skin.png" speed={0} />);
    tick(50);
    expect(images.map((image) => image.src)).toEqual(["skin.png", "own.png"]);
    expect(context.drawImage).toHaveBeenCalled();
    context.clearRect!.mockClear();
    images[0]!.onload!();
    expect(context.clearRect).toHaveBeenCalled();
  });

  it("falls back to colours while a picture is missing", () => {
    stubImage(0);
    const context = fakeContext();
    render(<ModelViewer label="Square" model={square} />);
    tick(50);
    expect(context.drawImage).not.toHaveBeenCalled();
    expect(context.fill).toHaveBeenCalled();
  });

  it("reads glTF text and bytes", () => {
    stubImage(8);
    fakeContext();
    const json = JSON.stringify(document3d({ buffers: [{ uri: dataUri() }] }));
    const { rerender } = render(<ModelViewer label="Text" model={json} />);
    tick(50);
    rerender(<ModelViewer label="Text" model={glb(document3d(), binary())} />);
    tick(50);
    expect(images.length).toBeGreaterThan(0);
  });
});

describe("Lanyard with a back", () => {
  const badge = (): HTMLElement => screen.getByRole("button", { name: "Badge" });
  const pressed = (): string | null => badge().getAttribute("aria-pressed");

  it("turns over by tap and keys, not by dragging", () => {
    render(
      <Lanyard label="Badge" back="back">
        front
      </Lanyard>,
    );
    pointer(badge(), "pointerdown");
    pointer(badge(), "pointermove", { x: 2 });
    pointer(badge(), "pointerup");
    expect(pressed()).toBe("true");
    tick(5000);
    expect(badge().style.transform).toMatch(/rotateY\((179|180)/);
    pointer(badge(), "pointerdown");
    pointer(badge(), "pointermove", { x: 80 });
    pointer(badge(), "pointerup");
    expect(pressed()).toBe("true");
    pointer(badge(), "pointerdown");
    pointer(badge(), "pointercancel");
    expect(pressed()).toBe("true");
    fireEvent.keyDown(badge(), { key: "Enter" });
    expect(pressed()).toBe("false");
    fireEvent.keyDown(badge(), { key: " " });
    expect(pressed()).toBe("true");
    fireEvent.keyDown(badge(), { key: "ArrowRight" });
  });
});
