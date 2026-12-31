import { type ReactNode } from "react";
export type CallChipProps = {
    /** Name of the tool that was called. */
    name: string;
    status: "busy" | "success" | "error";
    /** Short note beside the name, e.g. the file or the duration. */
    meta?: string;
    /** Arguments or result; with it the chip opens. */
    children?: ReactNode;
    className?: string;
};
/** A tool call as a small chip: it spins while running, then shows how it went. */
export declare function CallChip({ name, status, meta, children, className }: CallChipProps): import("react").JSX.Element;
