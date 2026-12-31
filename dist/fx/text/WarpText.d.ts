export type WarpTextProps = {
    text: string;
    /** `wave`: a flag in the wind. `fuzz`: torn rows like a bad signal, calmer until pointed at. */
    variant?: "wave" | "fuzz";
    className?: string;
};
/** Canvas text that is bent slice by slice. */
export declare function WarpText({ text, variant, className }: WarpTextProps): import("react").JSX.Element;
