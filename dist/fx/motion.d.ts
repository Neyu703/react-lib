import { type RefObject } from "react";
import { reducedMotion } from "../effects/ticker.js";
export { reducedMotion };
/** True once the element is on screen. Without IntersectionObserver it counts as visible. */
export declare function useInView(ref: RefObject<Element | null>): boolean;
/** Calls `frame` with the elapsed milliseconds until it returns false. Returns the stop function. */
export declare function animate(frame: (elapsed: number) => boolean): () => void;
export declare const classes: (...names: (string | false | undefined)[]) => string;
