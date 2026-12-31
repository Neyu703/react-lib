export type Mesh = {
    points: readonly (readonly [number, number, number])[];
    /** Corners per face, counter-clockwise seen from outside. */
    faces: readonly (readonly number[])[];
};
export type ModelViewerProps = {
    /** Accessible name of the model. */
    label: string;
    /** A Wavefront OBJ text (only `v` and `f` lines count) or points and faces. */
    model: string | Mesh;
    /** Turns by itself, in radians per second. */
    speed?: number;
    className?: string;
};
/** Reads vertices and faces of an OBJ file. Negative indices count from the end, as the format allows. */
export declare function parseObj(source: string): Mesh;
/** A small model you can turn: drag or arrow keys. Flat shaded on a 2D canvas, so it needs no 3D library. */
export declare function ModelViewer({ label, model, speed, className }: ModelViewerProps): import("react").JSX.Element;
