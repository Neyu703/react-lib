import { type ReactNode } from "react";
export type TileWallProps = {
    /** Your own cards, dealt out over the rows. */
    items: readonly ReactNode[];
    rows?: number;
    /** Seconds one row needs to pass once. */
    duration?: number;
    /** Slant of the wall in degrees. */
    tilt?: number;
    className?: string;
};
/**
 * A slanted wall of cards: the rows drift against each other and give way to the pointer. It
 * holds still while something inside has the focus and with reduced motion.
 */
export declare function TileWall({ items, rows, duration, tilt, className }: TileWallProps): import("react").JSX.Element;
