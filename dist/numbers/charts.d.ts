import { type NumberTextProps } from "./text.js";
type SparklineProps = NumberTextProps & {
    /** Oldest first. */
    values: number[];
    /** Accessible name in front of the summary. */
    label: string;
    className?: string;
};
/** The course of a number as a small line, with the latest value at its end. */
export declare function Sparkline({ values, label, format, locale, className }: SparklineProps): import("react").JSX.Element | null;
type BarLabelsProps = NumberTextProps & {
    /** Values from zero up; negative ones are drawn as zero. */
    items: {
        label: string;
        value: number;
    }[];
    /** Accessible name of the chart. */
    label: string;
    /** Index of the emphasised bar. */
    highlight?: number;
    className?: string;
};
/** A few bars, each with its number on top. Screen readers get a plain list. */
export declare function BarLabels({ items, label, highlight, format, locale, className }: BarLabelsProps): import("react").JSX.Element;
export {};
