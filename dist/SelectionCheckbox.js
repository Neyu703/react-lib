import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
/** A row or header checkbox with a large hit area; the whole cell around the box is clickable. */
export function SelectionCheckbox({ label, checked, indeterminate = false, onChange, disabled }) {
    const ref = useRef(null);
    // `indeterminate` exists only as a DOM property, and a click clears it
    useEffect(() => {
        ref.current.indeterminate = indeterminate;
    });
    return (_jsx("label", { className: "selection-checkbox", title: label, children: _jsx("input", { ref: ref, type: "checkbox", "aria-label": label, checked: checked, disabled: disabled, onChange: (event) => onChange(event.target.checked) }) }));
}
