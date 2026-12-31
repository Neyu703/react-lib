export type RotatingWordsProps = {
    words: readonly string[];
    /** Milliseconds a word stays. */
    hold?: number;
    className?: string;
};
/** One word replaces the other: the old one leaves upwards while the new one rises. The width is that of the longest word. */
export declare function RotatingWords({ words, hold, className }: RotatingWordsProps): import("react").JSX.Element;
