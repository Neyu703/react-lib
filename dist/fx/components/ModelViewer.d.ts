import type { GltfDecoders } from "./gltf/decompress.js";
import { type ModelSource } from "./useModel.js";
export type ModelViewerLabels = {
    play: string;
    pause: string;
    animation: string;
    loading: string;
    error: string;
    unsupported: string;
    empty: string;
    retry: string;
};
export type ModelViewerProps = {
    /** Accessible name of the model. */
    label: string;
    /** A Wavefront OBJ text, a glTF file (GLB bytes or JSON with embedded data) or points and faces. Undefined while the app still fetches it. */
    model: ModelSource | undefined;
    /** Loaders for meshopt and Draco compressed glTF files, only called when a file needs them. */
    decoders?: GltfDecoders;
    /** Name of the animation to start with; without it the first one. */
    animation?: string;
    labels?: Partial<ModelViewerLabels>;
    /** Picture stretched over the faces that have texture coordinates but no picture of their own. */
    texture?: string;
    /** Turns by itself, in radians per second. */
    speed?: number;
    className?: string;
};
/** A small model you can turn: drag or arrow keys. Flat shaded on a 2D canvas, so it needs no 3D library. */
export declare function ModelViewer({ label, model, texture: skin, speed, className, decoders, animation, labels }: ModelViewerProps): import("react").JSX.Element;
