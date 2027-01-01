import type { Mesh } from "../mesh.js";
import { type GltfDecoders } from "./decompress.js";
/**
 * Reads the triangles of a glTF 2.0 file (GLB, or JSON with embedded data) with node transforms, base colours, base
 * colour textures, skins, morph targets and animations. External files are not read, compressed ones need `loadGltf`.
 */
export declare function parseGltf(data: ArrayBuffer | string): Mesh;
export declare const needsDecoder: (data: ArrayBuffer | string) => boolean;
/** Like `parseGltf`, but also reads meshopt and Draco compressed files with the decoders given. */
export declare function loadGltf(data: ArrayBuffer | string, decoders?: GltfDecoders): Promise<Mesh>;
