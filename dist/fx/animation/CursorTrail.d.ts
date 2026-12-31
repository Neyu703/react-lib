import { type ReactNode } from "react";
import { type TrailVariant } from "./trailScenes.js";
export type CursorTrailProps = {
    children?: ReactNode;
    variant?: TrailVariant;
    /** Any CSS colour; without one `--fx-accent`. `splash` brings its own hues. */
    color?: string;
    className?: string;
};
/**
 * An area whose pointer or finger leaves something behind. The drawing lies on top, takes no clicks
 * and stays off with reduced motion.
 */
export declare function CursorTrail({ children, variant, color, className }: CursorTrailProps): import("react").JSX.Element;
