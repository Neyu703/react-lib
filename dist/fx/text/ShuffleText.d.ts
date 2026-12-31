export type ShuffleTextProps = {
    text: string;
    /** Letters that pass by in each window before the right one stays. */
    turns?: number;
    /** Slides through again when the pointer enters. */
    replayOnHover?: boolean;
    className?: string;
};
/** Every letter has its own window in which other letters slide past until it arrives. */
export declare function ShuffleText({ text, turns, replayOnHover, className }: ShuffleTextProps): import("react").JSX.Element;
