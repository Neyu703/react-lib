import { type NumberTextProps } from "./text.js";
export type AnimatedNumberVariant = "count" | "big" | "odometer" | "flip" | "slot" | "roll" | "scramble" | "blur" | "push" | "pop" | "retype" | "stagger";
type Props = NumberTextProps & {
    value: number;
    /** How the change is shown. */
    variant?: AnimatedNumberVariant;
    /** Starts here and moves to `value` when the number appears. */
    from?: number;
    /** Small text below the number, e.g. what is counted. */
    caption?: string;
    className?: string;
};
/**
 * A number that shows its change. Everything is sized in `em`, so the font size around it sets the size. Screen readers
 * get the final value only, and with the animations switched off or reduced it simply changes.
 */
export declare function AnimatedNumber({ value, variant, from, caption, format, locale, className }: Props): import("react").JSX.Element;
export {};
