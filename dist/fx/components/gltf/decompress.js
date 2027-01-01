import { bytesOf, COMPONENTS, UnsupportedModelError, WIDTH } from "./document.js";
const meshoptOf = (view) => view.extensions?.EXT_meshopt_compression ?? view.extensions?.KHR_meshopt_compression;
const dracoOf = (primitive) => primitive.extensions?.KHR_draco_mesh_compression;
const primitivesOf = ({ json }) => (json.meshes ?? []).flatMap((mesh) => mesh.primitives);
export const isCompressed = (document) => (document.json.bufferViews ?? []).some(meshoptOf) || primitivesOf(document).some(dracoOf);
/** Appends the bytes as a new buffer with its own view and returns the index of that view. */
const addView = ({ json, buffers }, bytes) => {
    buffers.push(bytes);
    const views = (json.bufferViews ??= []);
    views.push({ buffer: buffers.length - 1, byteLength: bytes.length });
    return views.length - 1;
};
const unpackMeshopt = async (document, load) => {
    const decoder = await load();
    await decoder.ready;
    for (const view of document.json.bufferViews) {
        const packed = meshoptOf(view);
        if (!packed)
            continue;
        const { buffer, byteOffset = 0, byteLength, byteStride, count, mode, filter } = packed;
        const target = new Uint8Array(count * byteStride);
        decoder.decodeGltfBuffer(target, count, byteStride, document.buffers[buffer].subarray(byteOffset, byteOffset + byteLength), mode, filter);
        document.buffers.push(target);
        Object.assign(view, { buffer: document.buffers.length - 1, byteOffset: 0, byteLength: target.length });
    }
};
const unpackDraco = async (document, load) => {
    const draco = await load();
    const types = {
        5120: draco.DT_INT8,
        5121: draco.DT_UINT8,
        5122: draco.DT_INT16,
        5123: draco.DT_UINT16,
        5125: draco.DT_UINT32,
        5126: draco.DT_FLOAT32,
    };
    /** Lets the decoder write into its own memory and copies the result out. */
    const copy = (length, write) => {
        const pointer = draco._malloc(length);
        const done = write(pointer);
        const bytes = draco.HEAPU8.slice(pointer, pointer + length);
        draco._free(pointer);
        if (!done)
            throw new Error("glTF: Draco data could not be read");
        return bytes;
    };
    const accessors = document.json.accessors;
    for (const primitive of primitivesOf(document)) {
        const packed = dracoOf(primitive);
        if (!packed)
            continue;
        const decoder = new draco.Decoder();
        const buffer = new draco.DecoderBuffer();
        const mesh = new draco.Mesh();
        try {
            const data = bytesOf(document, packed.bufferView);
            buffer.Init(data, data.length);
            if (!decoder.DecodeBufferToMesh(buffer, mesh).ok())
                throw new Error("glTF: Draco data could not be read");
            for (const [name, id] of Object.entries(packed.attributes)) {
                const accessor = accessors[primitive.attributes[name]];
                const length = mesh.num_points() * WIDTH[accessor.type] * COMPONENTS[accessor.componentType].size;
                const bytes = copy(length, (pointer) => decoder.GetAttributeDataArrayForAllPoints(mesh, decoder.GetAttributeByUniqueId(mesh, id), types[accessor.componentType], length, pointer));
                // The decoded data is packed tightly, whatever the accessor said before
                accessor.bufferView = addView(document, bytes);
                accessor.byteOffset = 0;
                accessor.count = mesh.num_points();
            }
            const length = mesh.num_faces() * 3 * 4;
            const indices = copy(length, (pointer) => decoder.GetTrianglesUInt32Array(mesh, length, pointer));
            accessors.push({ bufferView: addView(document, indices), componentType: 5125, count: length / 4, type: "SCALAR" });
            primitive.indices = accessors.length - 1;
        }
        finally {
            draco.destroy(mesh);
            draco.destroy(buffer);
            draco.destroy(decoder);
        }
    }
};
/** Rewrites the compressed parts of the document into plain ones. */
export const decompress = async (document, decoders) => {
    if ((document.json.bufferViews ?? []).some(meshoptOf)) {
        if (!decoders.meshopt)
            throw new UnsupportedModelError("glTF: meshopt compression needs the meshopt decoder");
        await unpackMeshopt(document, decoders.meshopt);
    }
    if (primitivesOf(document).some(dracoOf)) {
        if (!decoders.draco)
            throw new UnsupportedModelError("glTF: Draco compression needs the draco decoder");
        await unpackDraco(document, decoders.draco);
    }
};
