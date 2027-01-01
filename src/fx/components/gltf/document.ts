/** The parts of a glTF 2.0 file that the viewer reads, and access to its binary data. */

export type Meshopt = {
  buffer: number;
  byteOffset?: number;
  byteLength: number;
  byteStride: number;
  count: number;
  mode: string;
  filter?: string;
};
export type BufferView = {
  buffer: number;
  byteOffset?: number;
  byteLength?: number;
  byteStride?: number;
  extensions?: { EXT_meshopt_compression?: Meshopt; KHR_meshopt_compression?: Meshopt };
};
export type Accessor = {
  bufferView?: number;
  byteOffset?: number;
  componentType: number;
  normalized?: boolean;
  count: number;
  type: "SCALAR" | "VEC2" | "VEC3" | "VEC4" | "MAT4";
  sparse?: {
    count: number;
    indices: { bufferView: number; byteOffset?: number; componentType: number };
    values: { bufferView: number; byteOffset?: number };
  };
};
export type Node = {
  mesh?: number;
  skin?: number;
  weights?: number[];
  children?: number[];
  matrix?: number[];
  translation?: number[];
  rotation?: number[];
  scale?: number[];
};
export type Primitive = {
  attributes: Record<string, number>;
  indices?: number;
  material?: number;
  mode?: number;
  targets?: { POSITION?: number }[];
  extensions?: { KHR_draco_mesh_compression?: { bufferView: number; attributes: Record<string, number> } };
};
export type TextureInfo = {
  index: number;
  texCoord?: number;
  extensions?: { KHR_texture_transform?: { offset?: number[]; rotation?: number; scale?: number[]; texCoord?: number } };
};
export type Animation = {
  name?: string;
  channels: { sampler: number; target: { node?: number; path: string } }[];
  samplers: { input: number; output: number; interpolation?: string }[];
};
export type Gltf = {
  extensionsUsed?: string[];
  extensionsRequired?: string[];
  scene?: number;
  scenes?: { nodes?: number[] }[];
  nodes?: Node[];
  meshes?: { weights?: number[]; primitives: Primitive[] }[];
  skins?: { joints: number[]; inverseBindMatrices?: number }[];
  animations?: Animation[];
  accessors?: Accessor[];
  bufferViews?: BufferView[];
  buffers?: { uri?: string; byteLength?: number }[];
  materials?: { pbrMetallicRoughness?: { baseColorFactor?: number[]; baseColorTexture?: TextureInfo } }[];
  textures?: { source?: number; extensions?: { EXT_texture_webp?: { source: number } } }[];
  images?: { uri?: string; bufferView?: number; mimeType?: string }[];
};
export type Document = { json: Gltf; buffers: Uint8Array[] };

/** A file that is fine but uses something the viewer cannot show. */
export class UnsupportedModelError extends Error {
  override name = "UnsupportedModelError";
}

const fromDataUri = (uri: string): Uint8Array => {
  if (!uri.startsWith("data:")) throw new UnsupportedModelError("glTF: only embedded data (GLB or data URIs) is supported");
  return Uint8Array.from(atob(uri.slice(uri.indexOf(",") + 1)), (char) => char.charCodeAt(0));
};

/** The JSON part and the buffers of a GLB file, or of plain glTF JSON. */
export const unpack = (data: ArrayBuffer | string): Document => {
  let json: Gltf;
  let binary: Uint8Array | undefined;
  if (typeof data === "string") json = JSON.parse(data) as Gltf;
  else {
    const view = new DataView(data);
    if (view.getUint32(0, true) !== 0x46546c67) json = JSON.parse(new TextDecoder().decode(data)) as Gltf;
    else {
      const length = view.getUint32(12, true);
      json = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 20, length))) as Gltf;
      const start = 20 + length;
      if (start < data.byteLength) binary = new Uint8Array(data, start + 8, view.getUint32(start, true));
    }
  }
  // Only the first buffer may be the binary chunk; others without a URI are placeholders of compressed files
  const buffers = (json.buffers ?? []).map((buffer, at) =>
    buffer.uri ? fromDataUri(buffer.uri) : ((at === 0 ? binary : undefined) ?? new Uint8Array(buffer.byteLength ?? 0)),
  );
  return { json, buffers };
};

type Component = { size: number; get: (view: DataView, at: number) => number; one: number };

export const COMPONENTS: Record<number, Component> = {
  5120: { size: 1, get: (view, at) => view.getInt8(at), one: 127 },
  5121: { size: 1, get: (view, at) => view.getUint8(at), one: 255 },
  5122: { size: 2, get: (view, at) => view.getInt16(at, true), one: 32767 },
  5123: { size: 2, get: (view, at) => view.getUint16(at, true), one: 65535 },
  5125: { size: 4, get: (view, at) => view.getUint32(at, true), one: 1 },
  5126: { size: 4, get: (view, at) => view.getFloat32(at, true), one: 1 },
};
export const WIDTH = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

export const bytesOf = ({ json, buffers }: Document, index: number): Uint8Array => {
  const view = json.bufferViews![index]!;
  const start = view.byteOffset ?? 0;
  return buffers[view.buffer]!.subarray(start, view.byteLength === undefined ? undefined : start + view.byteLength);
};

const values = (bytes: Uint8Array, offset: number, type: number, width: number, count: number, stride?: number): number[][] => {
  const { size, get } = COMPONENTS[type]!;
  const view = new DataView(bytes.buffer, bytes.byteOffset + offset);
  const step = stride ?? size * width;
  return Array.from({ length: count }, (_, at) => Array.from({ length: width }, (_part, part) => get(view, at * step + part * size)));
};

/** The elements of an accessor, normalised whole numbers as fractions. */
export const readAccessor = (document: Document, index: number): number[][] => {
  const { json } = document;
  const accessor = json.accessors![index]!;
  const { componentType, count, bufferView, sparse } = accessor;
  const width = WIDTH[accessor.type];
  const result =
    bufferView === undefined
      ? Array.from({ length: count }, () => new Array<number>(width).fill(0))
      : values(bytesOf(document, bufferView), accessor.byteOffset ?? 0, componentType, width, count, json.bufferViews![bufferView]!.byteStride);
  if (sparse) {
    const { indices, values: replacements } = sparse;
    const at = values(bytesOf(document, indices.bufferView), indices.byteOffset ?? 0, indices.componentType, 1, sparse.count);
    const replaced = values(bytesOf(document, replacements.bufferView), replacements.byteOffset ?? 0, componentType, width, sparse.count);
    at.forEach(([element], item) => {
      result[element!] = replaced[item]!;
    });
  }
  if (!accessor.normalized) return result;
  const { one } = COMPONENTS[componentType]!;
  return result.map((element) => element.map((value) => Math.max(-1, value / one)));
};
