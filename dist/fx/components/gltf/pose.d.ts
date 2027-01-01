import { type Animation, type Document, type Node } from "./document.js";
/** Column-major 4×4 product, as glTF stores matrices. */
export declare const multiply: (a: readonly number[], b: readonly number[]) => number[];
export declare const IDENTITY: readonly number[];
/** World matrix of every node of the scene; nodes outside it stay undefined. */
export declare const worldMatrices: (nodes: readonly Node[], roots: readonly number[]) => number[][];
export type Clip = {
    name: string;
    duration: number;
    apply: (nodes: readonly Node[], time: number) => Node[];
};
/** Reads the keys of an animation once; `apply` returns the nodes as they are at a time. */
export declare const readClip: (document: Document, { name, channels, samplers }: Animation, index: number) => Clip;
