import { type ReactNode } from "react";
export interface StackItem {
    id: string;
    /** Name for screen readers and the drag preview. */
    label: string;
    content: ReactNode;
}
export type StackListTexts = {
    select: (label: string) => string;
    drag: (label: string) => string;
    up: string;
    down: string;
    moved: (count: number, position: number) => string;
};
export type StackListProps = {
    /** Accessible name of the list. */
    label: string;
    items: StackItem[];
    selected: readonly string[];
    onSelectedChange: (selected: string[]) => void;
    /** The new order of all ids; the app keeps it. */
    onReorder: (order: string[]) => void;
    texts?: StackListTexts;
    className?: string;
};
/** A sortable list where several picked rows travel together: while dragging they collapse into one stack with a
 *  count and the others make room. Without dragging: Alt and arrows on the handle, or the buttons of the bar. */
export declare function StackList({ label, items, selected, onSelectedChange, onReorder, texts, className }: StackListProps): import("react").JSX.Element;
