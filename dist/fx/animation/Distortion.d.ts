import { type ReactNode } from "react";
import type { DistortionVariant } from "./distortionShaders.js";
export type DistortionProps = {
    /**
     * `ripple` waves and `mesh` rubber for a picture, `metal` pours liquid metal into its shape
     * (use a picture with transparency). `laser`, `strands` and `orb` need none.
     */
    variant?: DistortionVariant;
    /** Address of the picture; from another origin it needs CORS. */
    image?: string;
    /** Accessible name. Without one the box is decoration. */
    label?: string;
    children?: ReactNode;
    className?: string;
};
/** A live WebGL surface. Without WebGL2 the plain picture stands there. */
export declare function Distortion({ variant, image, label, children, className }: DistortionProps): import("react").JSX.Element;
