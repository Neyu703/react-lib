import { type ReactNode } from "react";
export type PixelSwapProps = {
    first: ReactNode;
    second: ReactNode;
    /** `hover` also reacts to focus, `click` to Enter and Space; `manual` follows `active` only. */
    trigger?: "hover" | "click" | "manual";
    active?: boolean;
    columns?: number;
    rows?: number;
    /** Milliseconds for the whole swap. */
    duration?: number;
    className?: string;
};
/** Two contents that change places behind a mosaic of squares. */
export declare function PixelSwap({ first, second, trigger, active, columns, rows, duration, className, }: PixelSwapProps): import("react").JSX.Element;
