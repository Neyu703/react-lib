import type { CollapsibleContract } from "../shared/contracts.js";
/** A card that folds shut to its title; the whole title row is the target. The owner keeps the collapsed state. */
export declare function Collapsible({ collapsed, onToggle, title, id, toggleLabel, children }: CollapsibleContract): import("react").JSX.Element;
