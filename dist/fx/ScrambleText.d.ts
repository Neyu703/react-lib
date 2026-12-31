export type ScrambleTextProps = {
    text: string;
    /** Characters shown until a position is settled. */
    glyphs?: string;
    /** Milliseconds until the whole text stands. */
    duration?: number;
    /** Runs again when the pointer enters. */
    replayOnHover?: boolean;
    className?: string;
};
/** Random characters that settle into the text from left to right. */
export declare function ScrambleText({ text, glyphs, duration, replayOnHover, className }: ScrambleTextProps): import("react").JSX.Element;
