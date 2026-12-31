export type LatticeLoaderProps = {
    /** What is loading, for screen readers. */
    label?: string;
    /** Dots per side. */
    side?: number;
    /** wave: diagonally across. ripple: outwards from the middle. */
    pattern?: "wave" | "ripple";
    className?: string;
};
/** A grid of dots that light up in a pattern while something loads. */
export declare function LatticeLoader({ label, side, pattern, className }: LatticeLoaderProps): import("react").JSX.Element;
