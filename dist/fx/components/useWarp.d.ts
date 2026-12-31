import { type RefObject } from "react";
/**
 * Bends the pixels of `target` through an SVG displacement map: once on every change of `step`, and as far as a drag
 * goes. `map` is the feDisplacementMap of the filter `id`.
 */
export declare function useWarp(enabled: boolean, id: string, step: number, drag: number, target: RefObject<HTMLElement | null>, map: RefObject<SVGFEDisplacementMapElement | null>): void;
