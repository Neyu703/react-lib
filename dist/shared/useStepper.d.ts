import type { StepperContract } from "./contracts.js";
/** Holding a button waits this long before it repeats, then gets faster down to the minimum interval. */
export declare const STEPPER_DELAY_MS = 400;
export interface StepperControl {
    /** Takes a value within the limits; false when nothing changes. */
    set: (next: number) => boolean;
    /** One step up or down; false at the limit. */
    move: (direction: -1 | 1) => boolean;
    /** Steps again after `wait` and goes on, ever faster, until `stop` or the limit. */
    repeat: (direction: -1 | 1, wait?: number) => void;
    stop: () => void;
}
/** What plus and minus do to a number, on both platforms. */
export declare function useStepper({ value, onChange, min, max, step }: Required<Pick<StepperContract, "value" | "onChange" | "min" | "max" | "step">>): StepperControl;
