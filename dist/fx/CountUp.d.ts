export type CountUpProps = {
    value: number;
    /** Duration in milliseconds. */
    duration?: number;
    format?: (value: number) => string;
    className?: string;
};
/** A number that counts to its value; a later change counts on from what is shown. */
export declare function CountUp({ value, duration, format, className }: CountUpProps): import("react").JSX.Element;
