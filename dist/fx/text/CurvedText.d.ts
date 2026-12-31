export type CurvedTextProps = {
    text: string;
    /** Height of the arc in view box units; negative bends upwards. */
    bend?: number;
    /** View box units per second. */
    speed?: number;
    className?: string;
};
/** An endless line of text that runs along a curve. It can be grabbed and flung. */
export declare function CurvedText({ text, bend, speed, className }: CurvedTextProps): import("react").JSX.Element;
