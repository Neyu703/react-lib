import type { ReactNode } from "react";
export type ShimmerTextProps = {
    children: ReactNode;
    /** `shine`: a light runs over the text. `gradient`: the colours wander. `glow`: a tube that breathes. */
    variant?: "shine" | "gradient" | "glow";
    className?: string;
};
/** Colours and speed come from `--fx-color`, `--fx-accent` and `--fx-duration`. */
export declare function ShimmerText({ children, variant, className }: ShimmerTextProps): import("react").JSX.Element;
