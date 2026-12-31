export type FocusWordsProps = {
    text: string;
    /** Milliseconds the frame rests on a word. */
    hold?: number;
    className?: string;
};
/** A frame glides from word to word; the rest of the sentence steps out of focus. Pointing at a word takes it over. */
export declare function FocusWords({ text, hold, className }: FocusWordsProps): import("react").JSX.Element;
