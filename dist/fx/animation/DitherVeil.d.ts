import { type ReactNode } from "react";
export type DitherVeilProps = {
    children: ReactNode;
    /** Lifts the veil from outside; hover, focus and a tap lift it too. */
    revealed?: boolean;
    /** Edge of one dither pixel. */
    cell?: number;
    /** Any CSS colour; without one `--bg-card`. */
    color?: string;
    className?: string;
};
/** Hides its content behind a pixel veil that dissolves. */
export declare function DitherVeil({ children, revealed, cell, color, className }: DitherVeilProps): import("react").JSX.Element;
