import { type HTMLAttributes } from "react";
export type ScrollStackProps = HTMLAttributes<HTMLOListElement> & {
    /** Distance from the top of the scroller where the first card sticks, in px. */
    top?: number;
    /** How much of each covered card stays visible, in px. */
    peek?: number;
};
/** Cards that stick one over the other while the page scrolls. Where supported, covered ones step back. */
export declare function ScrollStack({ top, peek, className, children, ...rest }: ScrollStackProps): import("react").JSX.Element;
