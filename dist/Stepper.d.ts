export type StepperProps = {
    /** Accessible name of the value. */
    label: string;
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    id?: string;
    className?: string;
    /** Text shown (and read out) instead of the bare number. */
    format?: (value: number) => string;
    decreaseLabel?: string;
    increaseLabel?: string;
};
/** Holding a button waits this long before it repeats, then gets faster down to the minimum interval. */
export declare const STEPPER_DELAY_MS = 400;
/** Plus and minus around a value. A press counts at once, holding repeats and speeds up; letting go or sliding off stops.
 *  The value itself is a spinbutton: arrows, page keys, Home and End. */
export declare function Stepper({ label, value, onChange, min, max, step, disabled, id, className, format, decreaseLabel, increaseLabel, }: StepperProps): import("react").JSX.Element;
