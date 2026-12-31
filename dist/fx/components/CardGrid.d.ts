import type { HTMLAttributes } from "react";
export type CardGridProps = HTMLAttributes<HTMLDivElement> & {
    /** Everything is grey except around the pointer. */
    monochrome?: boolean;
    /** Smallest width of a column in px. */
    columnWidth?: number;
};
/**
 * A bento grid whose SpotlightCards share one light: it reaches across the gaps onto the neighbours.
 * A child with class `fx-wide` or `fx-tall` spans two tracks.
 */
export declare function CardGrid({ monochrome, columnWidth, className, style, children, onPointerMove, ...rest }: CardGridProps): import("react").JSX.Element;
