import type { EmptyStateContract } from "../../shared/contracts.js";
export type EmptyStateProps = EmptyStateContract & {
    className?: string;
};
/** Fills a list, table or page that has nothing to show yet, and offers the next step. */
export declare function EmptyState({ title, children, icon, action, level, className }: EmptyStateProps): import("react").JSX.Element;
