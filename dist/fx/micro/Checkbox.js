import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** A checkbox that squashes and springs while its tick draws itself. */
export function Checkbox({ checked, onChange, children, strike, disabled, className }) {
    return (_jsxs("label", { className: classes("fx-check", className), "data-strike": strike || undefined, children: [_jsx("input", { type: "checkbox", checked: checked, disabled: disabled, onChange: (event) => onChange(event.target.checked) }), _jsx("svg", { viewBox: "0 0 24 24", width: "24", height: "24", "aria-hidden": "true", children: _jsx("path", { d: "M6 12.5l4 4 8-9", pathLength: 1 }) }), _jsx("span", { children: children })] }));
}
