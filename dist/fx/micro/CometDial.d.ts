import type { ReactNode } from "react";
export type CometDialProps = {
    label: string;
    /** 0 to 1; leave out while the end is unknown, then the comet keeps circling. */
    value?: number;
    size?: number;
    /** Shown in the middle instead of the percentage. */
    children?: ReactNode;
    className?: string;
};
/** A progress ring led by a glowing comet head. */
export declare function CometDial({ label, value, size, children, className }: CometDialProps): import("react").JSX.Element;
