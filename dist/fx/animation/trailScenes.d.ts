import type { CanvasFrame } from "../canvas.js";
type Point = {
    x: number;
    y: number;
};
export type Frame = Pick<CanvasFrame, "width" | "height" | "delta" | "time"> & {
    context: CanvasRenderingContext2D;
    /** `presses` counts presses, so a scene can react to each one once. */
    pointer: Point & {
        inside: boolean;
        presses: number;
    };
    /** The canvas's CSS `color`. */
    color: string;
};
export type Scene = (frame: Frame) => void;
export type TrailVariant = "blob" | "glow" | "ghost" | "swarm" | "splash" | "ribbons" | "pixels" | "metaballs" | "grid";
export declare const TRAIL_SCENES: Record<TrailVariant, () => Scene>;
export {};
