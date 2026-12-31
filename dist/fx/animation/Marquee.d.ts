import { type ReactNode } from "react";
export type MarqueeProps = {
    children: ReactNode;
    /** Seconds for one round. */
    duration?: number;
    reverse?: boolean;
    /** Runs upwards; the box then needs a height. */
    vertical?: boolean;
    pauseOnHover?: boolean;
    className?: string;
};
/** An endless row. The second copy only fills the gap and is hidden from assistive technology. */
export declare function Marquee({ children, duration, reverse, vertical, pauseOnHover, className }: MarqueeProps): import("react").JSX.Element;
