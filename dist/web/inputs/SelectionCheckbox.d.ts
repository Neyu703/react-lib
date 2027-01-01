import type { SelectionCheckboxContract } from "../../shared/contracts.js";
export type SelectionCheckboxProps = SelectionCheckboxContract;
/** A row or header checkbox with a large hit area; the whole cell around the box is clickable. */
export declare function SelectionCheckbox({ label, checked, indeterminate, onChange, disabled }: SelectionCheckboxProps): import("react").JSX.Element;
