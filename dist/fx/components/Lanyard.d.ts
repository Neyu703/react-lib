import { type ReactNode } from "react";
export type LanyardProps = {
    /** Accessible name of the badge. */
    label: string;
    /** What is printed on the badge. */
    children: ReactNode;
    /** Length of the strap in px. */
    length?: number;
    className?: string;
};
/** A badge on a strap: grab it, swing it, let go. It comes to rest like a real pendulum on a rubber band. */
export declare function Lanyard({ label, children, length, className }: LanyardProps): import("react").JSX.Element;
