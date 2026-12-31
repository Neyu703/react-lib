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
export declare function parseObj(source: string): Mesh;
/**
 * Reads the triangles of a glTF 2.0 file (GLB, or JSON with embedded data) with node transforms, base colours and
 * base colour textures. Skins, animations and external files are not read.
 */
export declare function parseGltf(data: ArrayBuffer | string): Mesh;
