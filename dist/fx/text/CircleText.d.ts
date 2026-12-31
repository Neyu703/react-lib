export type CircleTextProps = {
    /** Runs once around the circle. */
    text: string;
    /** Diameter in pixels. */
    size?: number;
    /** Seconds for one turn. */
    duration?: number;
    className?: string;
};
/** Text on a turning circle; pointing at it slows it down. */
export declare function CircleText({ text, size, duration, className }: CircleTextProps): import("react").JSX.Element;
