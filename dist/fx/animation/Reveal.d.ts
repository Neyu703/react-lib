import { type ReactNode } from "react";
export type RevealProps = {
    children: ReactNode;
    /** Where the content comes from. */
    from?: "below" | "left" | "right" | "scale" | "blur" | "halftone" | "wipe";
    /** Delay in milliseconds. */
    delay?: number;
    className?: string;
};
/** Fades its content in once it is on screen. */
export declare function Reveal({ children, from, delay, className }: RevealProps): import("react").JSX.Element;
