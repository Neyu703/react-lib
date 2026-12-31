export type VelocityRowsProps = {
    /** One endless row per entry; neighbours run in opposite directions. */
    rows: readonly string[];
    /** Pixels per second while the page rests. */
    speed?: number;
    className?: string;
};
/** Big lines of text that drift and speed up and lean with the scroll velocity. */
export declare function VelocityRows({ rows, speed, className }: VelocityRowsProps): import("react").JSX.Element;
