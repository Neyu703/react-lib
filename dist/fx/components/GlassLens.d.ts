import { type HTMLAttributes } from "react";
export type GlassLensProps = HTMLAttributes<HTMLDivElement> & {
    /** Diameter of the lens in px. */
    size?: number;
};
/** A drop of glass that floats over the content after the pointer or finger, a little behind and stretched by speed. */
export declare function GlassLens({ size, className, children, onPointerMove, ...rest }: GlassLensProps): import("react").JSX.Element;
