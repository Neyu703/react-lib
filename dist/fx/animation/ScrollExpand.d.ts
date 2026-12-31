import { type ReactNode } from "react";
export type ScrollExpandProps = {
    children: ReactNode;
    /** Size at the start, as a share of the full size. */
    from?: number;
    className?: string;
};
/** The content opens up to its full size while it scrolls into view, and closes on the way back. */
export declare function ScrollExpand({ children, from, className }: ScrollExpandProps): import("react").JSX.Element;
