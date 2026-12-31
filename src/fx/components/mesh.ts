export type Point = readonly [number, number, number];

export type Mesh = {
  points: readonly Point[];
  /** Corners per face, counter-clockwise seen from outside. */
  faces: readonly (readonly number[])[];
  /** Texture coordinates from 0 to 1, origin at the top left of the picture. */
  uvs?: readonly (readonly [number, number])[];
  /** Per face: indices into `uvs`, one per corner. */
  faceUvs?: readonly (readonly number[] | undefined)[];
  /** Per face: picture to stretch over it. */
  faceTextures?: readonly (string | undefined)[];
  /** Per face: CSS colour instead of the colour of the element. */
  faceColours?: readonly (string | undefined)[];
};

/** Reads `v`, `vt` and `f` lines of a Wavefront OBJ file. Negative indices count from the end, as the format allows. */
export function parseObj(source: string): Mesh {
  const points: [number, number, number][] = [];
  const uvs: [number, number][] = [];
  const faces: number[][] = [];
  const faceUvs: (number[] | undefined)[] = [];
  const resolve = (text: string, length: number): number => {
    const index = parseInt(text, 10);
    return index < 0 ? length + index : index - 1;
  };
  for (const line of source.split("\n")) {
    const [kind, ...parts] = line.trim().split(/\s+/);
    if (kind === "v") points.push([Number(parts[0]), Number(parts[1]), Number(parts[2])]);
    // OBJ counts v from the bottom, pictures from the top
    if (kind === "vt") uvs.push([Number(parts[0]), 1 - Number(parts[1])]);
    if (kind === "f") {
      const face = parts.map((part) => resolve(part, points.length));
      if (face.length < 3 || !face.every((index) => points[index])) continue;
      const corners = parts.map((part) => resolve(part.split("/")[1] ?? "", uvs.length));
      faces.push(face);
      faceUvs.push(corners.every((index) => uvs[index]) ? corners : undefined);
    }
  }
  return { points, faces, uvs, faceUvs };
}

type Accessor = {
  bufferView: number;
  byteOffset?: number;
  componentType: number;
  count: number;
  type: "SCALAR" | "VEC2" | "VEC3";
};
type Node = {
  mesh?: number;
  children?: number[];
  matrix?: number[];
  translation?: number[];
  rotation?: number[];
  scale?: number[];
};
type Gltf = {
  scene?: number;
  scenes?: { nodes?: number[] }[];
  nodes?: Node[];
  meshes?: { primitives: { attributes: Record<string, number>; indices?: number; material?: number; mode?: number }[] }[];
  accessors?: Accessor[];
  bufferViews?: { buffer: number; byteOffset?: number; byteStride?: number }[];
  buffers?: { uri?: string }[];
  materials?: { pbrMetallicRoughness?: { baseColorFactor?: number[]; baseColorTexture?: { index: number } } }[];
  textures?: { source: number }[];
  images?: { uri?: string; bufferView?: number; mimeType?: string }[];
};

/** Size in bytes, reader and the value that stands for 1.0 of each component type. */
const COMPONENTS: Record<number, [number, (view: DataView, at: number) => number, number]> = {
  5121: [1, (view, at) => view.getUint8(at), 255],
  5123: [2, (view, at) => view.getUint16(at, true), 65535],
  5125: [4, (view, at) => view.getUint32(at, true), 1],
  5126: [4, (view, at) => view.getFloat32(at, true), 1],
};
const WIDTH = { SCALAR: 1, VEC2: 2, VEC3: 3 };

const fromDataUri = (uri: string): Uint8Array => {
  if (!uri.startsWith("data:")) throw new Error("glTF: only embedded data (GLB or data URIs) is supported");
  return Uint8Array.from(atob(uri.slice(uri.indexOf(",") + 1)), (char) => char.charCodeAt(0));
};

const toDataUri = (bytes: Uint8Array, mime: string): string =>
  `data:${mime};base64,${btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""))}`;

/** The JSON part and the binary part of a GLB file, or plain glTF JSON. */
const unpack = (data: ArrayBuffer | string): { json: Gltf; binary?: Uint8Array } => {
  if (typeof data === "string") return { json: JSON.parse(data) as Gltf };
  const view = new DataView(data);
  if (view.getUint32(0, true) !== 0x46546c67) return { json: JSON.parse(new TextDecoder().decode(data)) as Gltf };
  const length = view.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 20, length))) as Gltf;
  const start = 20 + length;
  const binary = start < data.byteLength ? new Uint8Array(data, start + 8, view.getUint32(start, true)) : undefined;
  return { json, binary };
};

/** Column-major 4×4 product, as glTF stores matrices. */
const multiply = (a: number[], b: number[]): number[] =>
  Array.from({ length: 16 }, (_, at) =>
    [0, 1, 2, 3].reduce((sum, k) => sum + a[k * 4 + (at % 4)]! * b[Math.floor(at / 4) * 4 + k]!, 0),
  );

const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

const local = ({ matrix, translation = [0, 0, 0], rotation = [0, 0, 0, 1], scale = [1, 1, 1] }: Node): number[] => {
  if (matrix) return matrix;
  const [x, y, z, w] = rotation as [number, number, number, number];
  const [sx, sy, sz] = scale as [number, number, number];
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    translation[0]!, translation[1]!, translation[2]!, 1,
  ];
};

/**
 * Reads the triangles of a glTF 2.0 file (GLB, or JSON with embedded data) with node transforms, base colours and
 * base colour textures. Skins, animations and external files are not read.
 */
export function parseGltf(data: ArrayBuffer | string): Mesh {
  const { json, binary } = unpack(data);
  const buffers = (json.buffers ?? []).map((buffer) => (buffer.uri ? fromDataUri(buffer.uri) : binary!));
  const bytesOf = (index: number): Uint8Array => {
    const view = json.bufferViews![index]!;
    return buffers[view.buffer]!.subarray(view.byteOffset ?? 0);
  };
  const read = (index: number): number[][] => {
    const accessor = json.accessors![index]!;
    const [size, get, one] = COMPONENTS[accessor.componentType]!;
    const width = WIDTH[accessor.type];
    const stride = json.bufferViews![accessor.bufferView]!.byteStride ?? size * width;
    const bytes = bytesOf(accessor.bufferView);
    const view = new DataView(bytes.buffer, bytes.byteOffset + (accessor.byteOffset ?? 0));
    // Whole numbers are only fractions where they describe texture coordinates
    const divide = accessor.type === "VEC2" ? one : 1;
    return Array.from({ length: accessor.count }, (_, at) =>
      Array.from({ length: width }, (_part, part) => get(view, at * stride + part * size) / divide),
    );
  };
  const picture = (texture: number): string => {
    const image = json.images![json.textures![texture]!.source]!;
    if (image.uri) return image.uri;
    const view = json.bufferViews![image.bufferView!] as { byteLength?: number };
    return toDataUri(bytesOf(image.bufferView!).subarray(0, view.byteLength), image.mimeType ?? "image/png");
  };

  const points: [number, number, number][] = [];
  const uvs: [number, number][] = [];
  const faces: number[][] = [];
  const faceUvs: (number[] | undefined)[] = [];
  const faceTextures: (string | undefined)[] = [];
  const faceColours: (string | undefined)[] = [];
  const pictures = new Map<number, string>();

  const visit = (index: number, parent: number[]): void => {
    const node = json.nodes![index]!;
    const world = multiply(parent, local(node));
    for (const primitive of node.mesh === undefined ? [] : json.meshes![node.mesh]!.primitives) {
      // 4 is a triangle list; lines, points and strips have no faces to shade
      if ((primitive.mode ?? 4) !== 4) continue;
      const first = points.length;
      const firstUv = uvs.length;
      for (const [x = 0, y = 0, z = 0] of read(primitive.attributes.POSITION!)) {
        points.push([0, 1, 2].map((row) => world[row]! * x + world[row + 4]! * y + world[row + 8]! * z + world[row + 12]!) as [number, number, number]);
      }
      const uv = primitive.attributes.TEXCOORD_0;
      if (uv !== undefined) for (const [u = 0, v = 0] of read(uv)) uvs.push([u, v]);
      const material = primitive.material === undefined ? undefined : json.materials![primitive.material]!.pbrMetallicRoughness;
      const factor = material?.baseColorFactor;
      const colour = factor && `rgb(${factor.slice(0, 3).map((part) => Math.round(255 * part ** (1 / 2.2))).join(", ")})`;
      const texture = material?.baseColorTexture?.index;
      if (texture !== undefined && !pictures.has(texture)) pictures.set(texture, picture(texture));
      const order =
        primitive.indices === undefined
          ? Array.from({ length: points.length - first }, (_, at) => at)
          : read(primitive.indices).map(([value = 0]) => value);
      for (let at = 0; at + 2 < order.length; at += 3) {
        const corners = order.slice(at, at + 3);
        faces.push(corners.map((corner) => first + corner));
        faceUvs.push(uv === undefined ? undefined : corners.map((corner) => firstUv + corner));
        faceTextures.push(texture === undefined ? undefined : pictures.get(texture));
        faceColours.push(colour);
      }
    }
    for (const child of node.children ?? []) visit(child, world);
  };
  for (const root of json.scenes?.[json.scene ?? 0]?.nodes ?? []) visit(root, IDENTITY);
  return { points, faces, uvs, faceUvs, faceTextures, faceColours };
}
