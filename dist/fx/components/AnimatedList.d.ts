import { type ReactNode } from "react";
export type ListEntry = {
    id: string;
    content: ReactNode;
};
export type AnimatedListProps = {
    /** Accessible name. */
    label: string;
    entries: readonly ListEntry[];
    selected?: string;
    onSelect: (id: string) => void;
    className?: string;
};
/** A scrolling list whose rows grow in as they come into view, with a highlight that follows pointer and arrow keys. */
export declare function AnimatedList({ label, entries, selected, onSelect, className }: AnimatedListProps): import("react").JSX.Element;
