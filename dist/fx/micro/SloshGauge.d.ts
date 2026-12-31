export type SloshGaugeProps = {
    label: string;
    /** 0 to 1. */
    value: number;
    format?: (value: number) => string;
    tone?: "tint" | "green" | "orange" | "red";
    className?: string;
};
/** A round tank filled with liquid that sloshes when the level changes. */
export declare function SloshGauge({ label, value, format, tone, className }: SloshGaugeProps): import("react").JSX.Element;
