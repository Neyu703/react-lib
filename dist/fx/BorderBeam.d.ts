import type { ReactNode } from "react";
export type BorderBeamProps = {
    children: ReactNode;
    /** Seconds for one round. */
    duration?: number;
    /** Width of the lit border in pixels. */
    width?: number;
    className?: string;
};
/** A light that runs around the border of its content. Colour from `--fx-accent`. */
export declare function BorderBeam({ children, duration, width, className }: BorderBeamProps): import("react").JSX.Element;
