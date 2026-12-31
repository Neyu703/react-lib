import { type ReactNode } from "react";
export type BorderBeamProps = {
    children: ReactNode;
    /** `beam`: a light runs round. `electric`: a crackling arc. `neon`: a glowing tube. */
    variant?: "beam" | "electric" | "neon";
    /** Seconds for one round, one crackle cycle or one breath. */
    duration?: number;
    /** Width of the lit border in pixels. */
    width?: number;
    className?: string;
};
/** A lit border around its content. Colour from `--fx-accent`. */
export declare function BorderBeam({ children, variant, duration, width, className }: BorderBeamProps): import("react").JSX.Element;
/** An SVG filter that shakes what it is applied to like a discharge. */
export declare function ElectricFilter({ id, duration, scale }: {
    id: string;
    duration: number;
    scale?: number;
}): import("react").JSX.Element;
