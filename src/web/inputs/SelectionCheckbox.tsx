import { useEffect, useRef } from "react";
import type { SelectionCheckboxContract } from "../../shared/contracts.js";

export type SelectionCheckboxProps = SelectionCheckboxContract;

/** A row or header checkbox with a large hit area; the whole cell around the box is clickable. */
export function SelectionCheckbox({ label, checked, indeterminate = false, onChange, disabled }: SelectionCheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  // `indeterminate` exists only as a DOM property, and a click clears it
  useEffect(() => {
    ref.current!.indeterminate = indeterminate;
  });
  return (
    <label className="selection-checkbox" title={label}>
      <input
        ref={ref}
        type="checkbox"
        aria-label={label}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}
