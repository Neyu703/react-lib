import { type ReactNode } from "react";
export type Slide = {
    id: string;
    /** Name for screen readers and the dots. */
    label: string;
    content: ReactNode;
};
/**
 * slide: one row that glides. depth: the neighbours stand behind, turned. ring: a 3D carousel.
 * arc: a row bent along a circle. morph: one place, the pixels melt into the next picture.
 * accordion: all side by side, the chosen one wide.
 */
export type CarouselVariant = "slide" | "depth" | "ring" | "arc" | "morph" | "accordion";
export type CarouselProps = {
    /** Accessible name. */
    label: string;
    slides: readonly Slide[];
    variant?: CarouselVariant;
    /** Moves on after this many milliseconds; rests under the pointer and with focus. */
    autoPlay?: number;
    onChange?: (id: string) => void;
    previousLabel?: string;
    nextLabel?: string;
    className?: string;
};
/** An endless carousel: drag, swipe, arrow keys, buttons and dots. The variant only changes how it looks. */
export declare function Carousel({ label, slides, variant, autoPlay, onChange, previousLabel, nextLabel, className, }: CarouselProps): import("react").JSX.Element;
