import { type ReactNode } from "react";
export type OrbitProps = {
    /** What circles around. */
    children: ReactNode;
    /** What stands in the middle. */
    center?: ReactNode;
    /** Radius in pixels. */
    radius?: number;
    /** Seconds for one round. */
    duration?: number;
    /** Degrees the ring is tipped back, so it reads as an orbit in space. */
    tip?: number;
    reverse?: boolean;
    className?: string;
};
/** Items that circle a centre and stay upright. Hover and focus hold them still. */
export declare function Orbit({ children, center, radius, duration, tip, reverse, className, }: OrbitProps): import("react").JSX.Element;
