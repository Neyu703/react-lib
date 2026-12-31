import type { StepperContract } from "../shared/contracts.js";
/** Plus and minus around a value. Holding a button repeats and speeds up. A screen reader changes the value by swiping. */
export declare function Stepper({ label, value, onChange, min, max, step, disabled, id, format, decreaseLabel, increaseLabel, }: StepperContract): import("react").JSX.Element;
