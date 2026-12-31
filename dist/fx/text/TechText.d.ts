export type TechTextProps = {
    text: string;
    /** Small caption under the measuring line. */
    note?: string;
    className?: string;
};
/** A heading set up like a drawing: corner brackets close in, a measuring line runs under it. */
export declare function TechText({ text, note, className }: TechTextProps): import("react").JSX.Element;
