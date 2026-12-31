export type TextRevealProps = {
    text: string;
    /** What comes in one after the other. */
    by?: "char" | "word";
    variant?: "rise" | "blur" | "flip";
    /** Delay between two parts in milliseconds. */
    stagger?: number;
    className?: string;
};
/** Text that comes in part by part once it is on screen. Screen readers get the plain sentence. */
export declare function TextReveal({ text, by, variant, stagger, className }: TextRevealProps): import("react").JSX.Element;
