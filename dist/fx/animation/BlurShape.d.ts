import type { ReactNode } from "react";
export type BlurShapeProps = {
    children?: ReactNode;
    shape?: "circle" | "rounded" | "triangle";
    className?: string;
};
/** An outline that is soft everywhere except around the pointer, where it comes into focus. */
export declare function BlurShape({ children, shape, className }: BlurShapeProps): import("react").JSX.Element;
