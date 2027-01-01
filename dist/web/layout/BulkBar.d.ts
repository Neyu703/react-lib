import type { BulkBarContract } from "../../shared/contracts.js";
export type BulkBarProps = BulkBarContract & {
    className?: string;
};
/** The bar for actions on several rows. It appears once something is picked and announces the count. */
export declare function BulkBar({ count, onClear, children, countText, clearLabel, className, }: BulkBarProps): import("react").JSX.Element;
