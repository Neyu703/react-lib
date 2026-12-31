import { type ReactNode } from "react";
export type LanyardProps = {
    /** Accessible name of the badge. */
    label: string;
    /** What is printed on the badge. */
    children: ReactNode;
    /** Back of the badge. With it, a tap or Enter turns the badge over. */
    back?: ReactNode;
    /** Length of the strap in px. */
    length?: number;
    className?: string;
};
/** A badge on a strap: grab it, swing it, let go. It twists in space as it moves and comes to rest like a pendulum. */
export declare function Lanyard({ label, children, back, length, className }: LanyardProps): import("react").JSX.Element;
