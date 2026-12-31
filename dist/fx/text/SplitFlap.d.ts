export type SplitFlapProps = {
    text: string;
    /** Number of tiles, shorter texts are filled with blanks. */
    length?: number;
    /** Milliseconds per flip. */
    speed?: number;
    className?: string;
};
/** A departure board: every tile flips through the drum until it shows its character. */
export declare function SplitFlap({ text, length, speed, className }: SplitFlapProps): import("react").JSX.Element;
