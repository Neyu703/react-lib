import { type Mesh } from "./mesh.js";
export type ModelViewerProps = {
    /** Accessible name of the model. */
    label: string;
    /** A Wavefront OBJ text, a glTF file (GLB bytes or JSON with embedded data) or points and faces. */
    model: string | ArrayBuffer | Mesh;
    /** Picture stretched over the faces that have texture coordinates but no picture of their own. */
    texture?: string;
    /** Turns by itself, in radians per second. */
    speed?: number;
    className?: string;
};
/** A small model you can turn: drag or arrow keys. Flat shaded on a 2D canvas, so it needs no 3D library. */
export declare function ModelViewer({ label, model, texture: skin, speed, className }: ModelViewerProps): import("react").JSX.Element;
