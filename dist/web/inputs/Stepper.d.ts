import type { StepperContract } from "../../shared/contracts.js";
export { STEPPER_DELAY_MS } from "../../shared/useStepper.js";
export type StepperProps = StepperContract & {
    className?: string;
};
/** Plus and minus around a value. A press counts at once, holding repeats and speeds up; letting go or sliding off stops.
 *  The value itself is a spinbutton: arrows, page keys, Home and End. */
export declare function Stepper({ label, value, onChange, min, max, step, disabled, id, className, format, decreaseLabel, increaseLabel, }: StepperProps): import("react").JSX.Element;
