/** The parts of a glTF 2.0 file that the viewer reads, and access to its binary data. */
/** A file that is fine but uses something the viewer cannot show. */
export class UnsupportedModelError extends Error {
    name = "UnsupportedModelError";
}
const fromDataUri = (uri) => {
    if (!uri.startsWith("data:"))
        throw new UnsupportedModelError("glTF: only embedded data (GLB or data URIs) is supported");
    return Uint8Array.from(atob(uri.slice(uri.indexOf(",") + 1)), (char) => char.charCodeAt(0));
};
/** The JSON part and the buffers of a GLB file, or of plain glTF JSON. */
export const unpack = (data) => {
    let json;
    let binary;
    if (typeof data === "string")
        json = JSON.parse(data);
    else {
        const view = new DataView(data);
        if (view.getUint32(0, true) !== 0x46546c67)
            json = JSON.parse(new TextDecoder().decode(data));
        else {
            const length = view.getUint32(12, true);
            json = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 20, length)));
            const start = 20 + length;
            if (start < data.byteLength)
                binary = new Uint8Array(data, start + 8, view.getUint32(start, true));
        }
    }
    // Only the first buffer may be the binary chunk; others without a URI are placeholders of compressed files
    const buffers = (json.buffers ?? []).map((buffer, at) => buffer.uri ? fromDataUri(buffer.uri) : ((at === 0 ? binary : undefined) ?? new Uint8Array(buffer.byteLength ?? 0)));
    return { json, buffers };
};
export const COMPONENTS = {
    5120: { size: 1, get: (view, at) => view.getInt8(at), one: 127 },
    5121: { size: 1, get: (view, at) => view.getUint8(at), one: 255 },
    5122: { size: 2, get: (view, at) => view.getInt16(at, true), one: 32767 },
    5123: { size: 2, get: (view, at) => view.getUint16(at, true), one: 65535 },
    5125: { size: 4, get: (view, at) => view.getUint32(at, true), one: 1 },
    5126: { size: 4, get: (view, at) => view.getFloat32(at, true), one: 1 },
};
export const WIDTH = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
export const bytesOf = ({ json, buffers }, index) => {
    const view = json.bufferViews[index];
    const start = view.byteOffset ?? 0;
    return buffers[view.buffer].subarray(start, view.byteLength === undefined ? undefined : start + view.byteLength);
};
const values = (bytes, offset, type, width, count, stride) => {
    const { size, get } = COMPONENTS[type];
    const view = new DataView(bytes.buffer, bytes.byteOffset + offset);
    const step = stride ?? size * width;
    return Array.from({ length: count }, (_, at) => Array.from({ length: width }, (_part, part) => get(view, at * step + part * size)));
};
/** The elements of an accessor, normalised whole numbers as fractions. */
export const readAccessor = (document, index) => {
    const { json } = document;
    const accessor = json.accessors[index];
    const { componentType, count, bufferView, sparse } = accessor;
    const width = WIDTH[accessor.type];
    const result = bufferView === undefined
        ? Array.from({ length: count }, () => new Array(width).fill(0))
        : values(bytesOf(document, bufferView), accessor.byteOffset ?? 0, componentType, width, count, json.bufferViews[bufferView].byteStride);
    if (sparse) {
        const { indices, values: replacements } = sparse;
        const at = values(bytesOf(document, indices.bufferView), indices.byteOffset ?? 0, indices.componentType, 1, sparse.count);
        const replaced = values(bytesOf(document, replacements.bufferView), replacements.byteOffset ?? 0, componentType, width, sparse.count);
        at.forEach(([element], item) => {
            result[element] = replaced[item];
        });
    }
    if (!accessor.normalized)
        return result;
    const { one } = COMPONENTS[componentType];
    return result.map((element) => element.map((value) => Math.max(-1, value / one)));
};
