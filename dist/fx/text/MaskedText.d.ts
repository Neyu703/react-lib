import type { ReactNode } from "react";
export type MaskedTextProps = {
    children: ReactNode;
    /** A picture that shows through the letters; without it moving colour fields do. */
    image?: string;
    className?: string;
};
/** A heading whose letters are a window onto a slowly moving picture. */
export declare function MaskedText({ children, image, className }: MaskedTextProps): import("react").JSX.Element;
