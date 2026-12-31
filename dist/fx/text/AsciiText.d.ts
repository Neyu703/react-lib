export type AsciiTextProps = {
    text: string;
    /** Height of one character cell in pixels. */
    cell?: number;
    className?: string;
};
/** The word rendered as a waving field of characters; the pointer stirs it up. */
export declare function AsciiText({ text, cell, className }: AsciiTextProps): import("react").JSX.Element;
