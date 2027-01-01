import { type RefObject } from "react";
export type CanvasFrame = {
    ctx: CanvasRenderingContext2D;
    /** Size in CSS pixels. */
    width: number;
    height: number;
    /** Seconds since the start and since the previous frame. */
    time: number;
    delta: number;
    /** Position inside the canvas; `inside` is false while the pointer is away. */
    pointer: {
        x: number;
        y: number;
        inside: boolean;
        down: boolean;
    };
    /** True with reduced motion: draw the finished picture, it is the only frame. */
    still: boolean;
};
/**
 * Runs `draw` every frame while the canvas is on screen. The element listening for the pointer is the
 * canvas' parent, so content layered above the canvas does not swallow it.
 */
export declare function useCanvas(draw: (frame: CanvasFrame) => void, deps?: readonly unknown[], 
/** Runs the loop despite reduced motion, because the user asked for the movement. */
moving?: boolean): RefObject<HTMLCanvasElement | null>;
