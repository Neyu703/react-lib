import type { Slide } from "./Carousel.js";
export type SphereGalleryProps = {
    label: string;
    items: readonly Slide[];
    /** dome: rows around a sphere. spiral: one endless looking coil, seen from the front. */
    layout?: "dome" | "spiral";
    /** Turns by itself, in degrees per second. 0 rests. */
    speed?: number;
    onSelect?: (id: string) => void;
    className?: string;
};
/** Items on a sphere or a coil that you spin by dragging, with momentum. Arrow keys step, focus turns to the item. */
export declare function SphereGallery({ label, items, layout, speed, onSelect, className }: SphereGalleryProps): import("react").JSX.Element;
