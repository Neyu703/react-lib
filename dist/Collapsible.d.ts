import type { MouseEvent, ReactNode } from "react";
type Props = {
    collapsed: boolean;
    onToggle: () => void;
    /** Shown beside the arrow while the card is collapsed. */
    title: ReactNode;
    id?: string;
    className?: string;
    /** Name of the arrow button. */
    toggleLabel?: string;
    onMouseOver?: (event: MouseEvent) => void;
    onMouseOut?: (event: MouseEvent) => void;
    children: ReactNode;
};
/**
 * A card that folds shut: the content closes over its row height, only the title and the arrow button stay.
 * Controlled: the owner keeps (and, if wanted, stores) the collapsed state.
 */
export declare function Collapsible({ collapsed, onToggle, title, id, className, toggleLabel, onMouseOver, onMouseOut, children, }: Props): import("react").JSX.Element;
export {};
