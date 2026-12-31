import { type ReactNode } from "react";
export type ElasticSliderProps = {
    /** Accessible name. */
    label: string;
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
    /** elastic: the track stretches past its ends. liquid: a drop that runs behind the knob. */
    variant?: "elastic" | "liquid";
    /** Shown before and after the track; they are pushed aside when the track stretches. */
    start?: ReactNode;
    end?: ReactNode;
    format?: (value: number) => string;
    className?: string;
};
/** A range input with a springy look. The native input does the work, so keys, touch and screen readers just work. */
export declare function ElasticSlider({ label, value, onChange, min, max, step, disabled, variant, start, end, format, className, }: ElasticSliderProps): import("react").JSX.Element;
