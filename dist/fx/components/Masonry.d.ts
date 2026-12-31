import { type HTMLAttributes } from "react";
import type { Slide } from "./Carousel.js";
export type MasonryProps = HTMLAttributes<HTMLUListElement> & {
    items: readonly Slide[];
    /** Smallest width of a column in px. */
    columnWidth?: number;
};
/** Pictures of any height packed into columns. They rise in one after the other and glide when the list changes. */
export declare function Masonry({ items, columnWidth, className, style, ...rest }: MasonryProps): import("react").JSX.Element;
