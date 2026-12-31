export type TypeTextProps = {
    /** One phrase is typed once; several are typed, erased and followed by the next. */
    phrases: readonly string[];
    /** Milliseconds per character. */
    speed?: number;
    /** How long a finished phrase stays. */
    hold?: number;
    caret?: boolean;
    className?: string;
};
export declare function TypeText({ phrases, speed, hold, caret, className }: TypeTextProps): import("react").JSX.Element;
