import type { MouseEvent } from "react";
import type { CollapsibleContract } from "../../shared/contracts.js";
type Props = CollapsibleContract & {
    className?: string;
    onMouseOver?: (event: MouseEvent) => void;
    onMouseOut?: (event: MouseEvent) => void;
};
/**
 * A card that folds shut: the content closes over its row height, only the title and the arrow button stay.
 * Controlled: the owner keeps (and, if wanted, stores) the collapsed state.
 */
export declare function Collapsible({ collapsed, onToggle, title, id, className, toggleLabel, onMouseOver, onMouseOut, children, }: Props): import("react").JSX.Element;
export {};
