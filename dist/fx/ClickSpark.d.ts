import { type ReactNode } from "react";
export type ClickSparkProps = {
    children: ReactNode;
    count?: number;
    /** How far the sparks fly, in pixels. */
    reach?: number;
    className?: string;
};
/** Sparks fly from the point of a press. */
export declare function ClickSpark({ children, count, reach, className }: ClickSparkProps): import("react").JSX.Element;
