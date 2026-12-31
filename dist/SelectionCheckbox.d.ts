export type SelectionCheckboxProps = {
    /** Accessible name, e.g. "Zeile Berlin wählen". */
    label: string;
    checked: boolean;
    /** Some, but not all, rows are picked. */
    indeterminate?: boolean;
    onChange: (on: boolean) => void;
    disabled?: boolean;
};
/** A row or header checkbox with a large hit area; the whole cell around the box is clickable. */
export declare function SelectionCheckbox({ label, checked, indeterminate, onChange, disabled }: SelectionCheckboxProps): import("react").JSX.Element;
