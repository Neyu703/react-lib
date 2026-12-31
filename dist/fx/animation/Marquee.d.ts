import { type ReactNode } from "react";
export type MarqueeProps = {
    children: ReactNode;
    /** Seconds for one round. */
    duration?: number;
    reverse?: boolean;
    pauseOnHover?: boolean;
    className?: string;
};
/** An endless row. The second copy only fills the gap and is hidden from assistive technology. */
export declare function Marquee({ children, duration, reverse, pauseOnHover, className }: MarqueeProps): import("react").JSX.Element;
