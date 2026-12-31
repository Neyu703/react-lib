import { type ReactNode } from "react";
export type ImageTrailProps = {
    /** Image addresses, shown one after the other. Decoration only. */
    images: readonly string[];
    children?: ReactNode;
    /** Pixels the pointer travels before the next image drops. */
    spacing?: number;
    className?: string;
};
/** Pictures drop along the way of the pointer, drift on in its direction and fade. */
export declare function ImageTrail({ images, children, spacing, className }: ImageTrailProps): import("react").JSX.Element;
