export type GlitchTextProps = {
    children: string;
    /** `always` keeps glitching, `hover` only while pointed at or focused. */
    when?: "always" | "hover";
    className?: string;
};
/** Two shifted colour copies of the text tear apart in slices. */
export declare function GlitchText({ children, when, className }: GlitchTextProps): import("react").JSX.Element;
