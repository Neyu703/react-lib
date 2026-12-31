import { type ReactNode } from "react";
export type MagnetProps = {
    children: ReactNode;
    /** Share of the distance to the pointer the content follows. */
    strength?: number;
    className?: string;
};
/** The content leans towards a mouse pointer and springs back. Touch is left alone. */
export declare function Magnet({ children, strength, className }: MagnetProps): import("react").JSX.Element;
