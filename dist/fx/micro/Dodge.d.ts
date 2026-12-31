import { type ReactNode } from "react";
export type DodgeProps = {
    children: ReactNode;
    /** While false it stands still. */
    active?: boolean;
    /** After this many escapes it gives up. */
    tries?: number;
    /** How far one escape goes, in pixels. */
    reach?: number;
    className?: string;
};
/** Content that slips away from a mouse pointer, for jokes and "are you really sure". Keyboard and touch reach it. */
export declare function Dodge({ children, active, tries, reach, className }: DodgeProps): import("react").JSX.Element;
