import { type ToneMap } from "./tones.js";
import type { EffectLook, EffectPattern, MarkPattern } from "./types.js";
export declare const FRAMES = 8;
export declare const isMarkPattern: (pattern: EffectPattern) => pattern is MarkPattern;
/** Draws only the marks of a look over what `target` already holds, so the look below stays readable. */
export declare const overlay: (tones: ToneMap, look: EffectLook & {
    readonly pattern: MarkPattern;
}, frame: number, target: Uint8ClampedArray) => void;
/** Fills `target` (RGBA, as large as the image) with one animation frame of a look. */
export declare const paint: (tones: ToneMap, look: EffectLook, frame: number, target: Uint8ClampedArray) => void;
