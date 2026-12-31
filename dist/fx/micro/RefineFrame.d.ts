import type { ReactNode } from "react";
export type RefineFrameProps = {
    children: ReactNode;
    /** True while the content is being rewritten. */
    busy: boolean;
    label?: string;
    className?: string;
};
/** A frame around something an assistant is working on: a light circles it, then it settles with a flash. */
export declare function RefineFrame({ children, busy, label, className }: RefineFrameProps): import("react").JSX.Element;
