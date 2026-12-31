import type { ReactNode } from "react";
export type EmptyStateProps = {
    /** What is missing, e.g. "Noch keine Einträge". */
    title: string;
    /** Why it is empty or what happens next. */
    children?: ReactNode;
    icon?: ReactNode;
    /** The next step, usually one `Button`. */
    action?: ReactNode;
    /** Level of the title in the page outline. */
    level?: 2 | 3 | 4;
    className?: string;
};
/** Fills a list, table or page that has nothing to show yet, and offers the next step. */
export declare function EmptyState({ title, children, icon, action, level, className }: EmptyStateProps): import("react").JSX.Element;
