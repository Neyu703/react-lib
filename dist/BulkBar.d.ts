import type { ReactNode } from "react";
export type BulkBarProps = {
    /** Number of picked rows; the bar is empty at 0. */
    count: number;
    onClear: () => void;
    /** The actions, usually buttons. */
    children: ReactNode;
    countText?: (count: number) => string;
    clearLabel?: string;
    className?: string;
};
/** The bar for actions on several rows. It appears once something is picked and announces the count. */
export declare function BulkBar({ count, onClear, children, countText, clearLabel, className, }: BulkBarProps): import("react").JSX.Element;
