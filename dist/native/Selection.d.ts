import type { BulkBarContract, SelectionCheckboxContract } from "../shared/contracts.js";
/** A checkbox for a row or for the whole list, with a target larger than its box. */
export declare function SelectionCheckbox({ label, checked, indeterminate, onChange, disabled }: SelectionCheckboxContract): import("react").JSX.Element;
/** The actions for several rows. They appear once something is picked, and the count is announced. */
export declare function BulkBar({ count, onClear, children, countText, clearLabel }: BulkBarContract): import("react").JSX.Element;
