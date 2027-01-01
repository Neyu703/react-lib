import { type ComponentPropsWithoutRef } from "react";
export type GlassSurfaceProps = ComponentPropsWithoutRef<"div"> & {
    /** Corner radius in px. */
    radius?: number;
    /** How strongly the rim bends the backdrop. */
    depth?: number;
};
/** A pane of glass: frosted everywhere, and in Chromium its rim also bends what lies behind, like a lens. */
export declare function GlassSurface({ radius, depth, className, style, children, ...rest }: GlassSurfaceProps): import("react").JSX.Element;
