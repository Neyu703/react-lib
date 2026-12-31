export type FallingTextProps = {
    text: string;
    /** What lets the words fall. */
    trigger?: "click" | "hover" | "view";
    /** Accessible name of the block, which is a button. */
    label?: string;
    className?: string;
};
/** Words drop out of the sentence, bounce on the floor and can be flicked around. */
export declare function FallingText({ text, trigger, label, className }: FallingTextProps): import("react").JSX.Element;
