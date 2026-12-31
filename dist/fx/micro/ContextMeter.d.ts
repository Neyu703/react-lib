export type ContextPart = {
    label: string;
    value: number;
};
export type ContextMeterProps = {
    label: string;
    parts: ContextPart[];
    /** What fits in total. */
    capacity: number;
    format?: (value: number) => string;
    /** Share from which the meter warns. */
    warnAt?: number;
    className?: string;
};
/** A stacked bar of what fills a budget, e.g. a model's context. Pointing at a legend entry lights its part. */
export declare function ContextMeter({ label, parts, capacity, format, warnAt, className }: ContextMeterProps): import("react").JSX.Element;
