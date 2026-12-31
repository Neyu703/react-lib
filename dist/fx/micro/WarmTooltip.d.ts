import { type ReactElement, type ReactNode } from "react";
export type WarmTooltipProps = {
    content: ReactNode;
    /** The element the tip describes; it has to take focus. */
    children: ReactElement<{
        "aria-describedby"?: string;
    }>;
    side?: "top" | "bottom";
    delayMs?: number;
    className?: string;
};
/** After a tip closed, the next one within this time opens at once. */
export declare const WARM_MS = 400;
/** A tooltip that waits before it shows, but answers at once while you move from one button to the next. */
export declare function WarmTooltip({ content, children, side, delayMs, className }: WarmTooltipProps): import("react").JSX.Element;
