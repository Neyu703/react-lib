import type { Slide } from "./Carousel.js";
export type FlyingPostersProps = {
    /** Accessible name. */
    label: string;
    items: readonly Slide[];
    /** How far a poster bends at speed, in px of depth. */
    bend?: number;
    className?: string;
};
/** Posters in a scroller. The faster it scrolls, the more each sheet curves in the wind, and it flattens at rest. */
export declare function FlyingPosters({ label, items, bend, className }: FlyingPostersProps): import("react").JSX.Element;
