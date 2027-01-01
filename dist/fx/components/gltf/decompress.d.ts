import { type Document } from "./document.js";
/** `MeshoptDecoder` of the package `meshoptimizer`. */
export type MeshoptDecoder = {
    ready?: Promise<unknown>;
    decodeGltfBuffer(target: Uint8Array, count: number, size: number, source: Uint8Array, mode: string, filter?: string): void;
};
/** The decoder module of the package `draco3d` or `draco3dgltf`, as `createDecoderModule` resolves it. */
export type DracoModule = {
    Decoder: new () => DracoDecoder;
    Mesh: new () => DracoMesh;
    DecoderBuffer: new () => {
        Init(data: Uint8Array, length: number): void;
    };
    destroy(object: unknown): void;
    _malloc(size: number): number;
    _free(pointer: number): void;
    HEAPU8: Uint8Array;
    DT_INT8: number;
    DT_UINT8: number;
    DT_INT16: number;
    DT_UINT16: number;
    DT_UINT32: number;
    DT_FLOAT32: number;
};
type DracoMesh = {
    num_points(): number;
    num_faces(): number;
};
type DracoDecoder = {
    DecodeBufferToMesh(buffer: unknown, mesh: DracoMesh): {
        ok(): boolean;
    };
    GetAttributeByUniqueId(mesh: DracoMesh, id: number): unknown;
    GetAttributeDataArrayForAllPoints(mesh: DracoMesh, attribute: unknown, type: number, length: number, pointer: number): boolean;
    GetTrianglesUInt32Array(mesh: DracoMesh, length: number, pointer: number): boolean;
};
/** Loaders of the decoders for compressed models. Only a file that needs one calls it. */
export type GltfDecoders = {
    meshopt?: () => Promise<MeshoptDecoder>;
    draco?: () => Promise<DracoModule>;
};
export declare const isCompressed: (document: Document) => boolean;
/** Rewrites the compressed parts of the document into plain ones. */
export declare const decompress: (document: Document, decoders: GltfDecoders) => Promise<void>;
export {};
