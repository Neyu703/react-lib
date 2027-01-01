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
    /** Animations that `pose` can play, durations in seconds. */
    animations?: readonly {
        name: string;
        duration: number;
    }[];
    /** The points at a time of one of the `animations`; the faces stay the same. */
    pose?: (animation: number, time: number) => readonly Point[];
};
/** Reads `v`, `vt` and `f` lines of a Wavefront OBJ file. Negative indices count from the end, as the format allows. */
export declare function parseObj(source: string): Mesh;
