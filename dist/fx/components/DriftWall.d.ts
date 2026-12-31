import type { Slide } from "./Carousel.js";
export type DriftWallProps = {
    label: string;
    items: readonly Slide[];
    columns?: number;
    /** Seconds for one round of a column. */
    duration?: number;
    /** Lays the wall back in perspective, like posters flying past. */
    tilted?: boolean;
    className?: string;
};
/** Columns of pictures drifting past each other, up and down in turns. Rests under the pointer. */
export declare function DriftWall({ label, items, columns, duration, tilted, className }: DriftWallProps): import("react").JSX.Element;
