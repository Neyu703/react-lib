import type { GltfDecoders } from "./gltf/decompress.js";
import { type Mesh } from "./mesh.js";
export type ModelSource = string | ArrayBuffer | Mesh;
export type ModelState = {
    status: "loading";
} | {
    status: "ready";
    mesh: Mesh;
}
/** `retry` only where trying again can help: the decoder may not have arrived. */
 | {
    status: "error";
    error: Error;
    retry?: () => void;
};
/** Reads a model: plain files at once, compressed ones after their decoder arrived. */
export declare function useModel(model: ModelSource | undefined, decoders?: GltfDecoders): ModelState;
