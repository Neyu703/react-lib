import { type NumberTextProps } from "./text.js";
export type NumberMeterVariant = "progress" | "ring" | "gauge" | "countdown" | "stopwatch" | "dial" | "ruler";
type Props = NumberTextProps & {
    value: number;
    /** Accessible name; the app says what is measured. */
    label: string;
    variant?: NumberMeterVariant;
    /** Range of `progress`, `ring`, `gauge` and `countdown`. */
    min?: number;
    max?: number;
    className?: string;
};
/**
 * A number together with a picture of its size. `ring` and `progress` write the share in percent, the others the value;
 * `countdown` takes the seconds left and `stopwatch` the seconds gone, the app does the ticking (`useNow`).
 */
export declare function NumberMeter({ value, label, variant, min, max, format, locale, className }: Props): import("react").JSX.Element;
export {};
