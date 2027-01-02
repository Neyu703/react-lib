import type { RulerDialContract } from "./contracts.js";
/** Distance between two ticks in px. */
export declare const RULER_GAP = 12;
/** Ticks drawn on each side of the needle. */
export declare const RULER_REACH = 20;
/** Movement below this many px is a tap. */
export declare const TAP_SLOP = 4;
type RulerDialOptions = Required<Pick<RulerDialContract, "value" | "onChange" | "min" | "max" | "step">> & {
    /** Asked at the start of every movement: true means no coasting, no gliding, no leaning. */
    isStill: () => boolean;
};
export interface RulerDialControl {
    /** Position of the ruler under the needle, in steps from `min`. */
    position: number;
    /** -1 to 1: how far the needle leans. */
    lean: number;
    /** Index of the last tick. */
    last: number;
    valueAt: (index: number) => number;
    /** A finger or pointer takes the ruler, also out of its coasting. */
    grab: () => void;
    /** `dx`: px moved since `grab`. */
    drag: (dx: number) => void;
    /** Lets go; a swipe coasts on and locks into a tick. */
    release: () => void;
    /** Brings the tick `offset` px beside the needle under it. */
    tap: (offset: number) => void;
    /** Steps at once, as keys do. */
    nudge: (steps: number) => void;
    jump: (index: number) => void;
}
/** The movement of a ruler dial, on both platforms. */
export declare function useRulerDial({ value, onChange, min, max, step, isStill }: RulerDialOptions): RulerDialControl;
/** The indexes of the ticks to draw around `position`. */
export declare function ticksAround(position: number, last: number): number[];
/** What a key does on a ruler dial; false for keys that are not its own. */
export declare function rulerKey(dial: RulerDialControl, key: string): boolean;
export {};
