export type SparklineProps = {
    /** What the line shows; start of the text screen readers get. */
    label: string;
    /** Oldest first; null leaves a gap. */
    values: readonly (number | null)[];
    format?: (value: number) => string;
    /** The text after the label; default: last, lowest and highest value. */
    describe?: (stats: {
        last: number;
        low: number;
        high: number;
    }) => string;
    emptyText?: string;
    className?: string;
};
/** A small line without axes for the course of a value. Fills the width it gets; the last value carries a dot. */
export declare function Sparkline({ label, values, format, describe, emptyText, className, }: SparklineProps): import("react").JSX.Element;
