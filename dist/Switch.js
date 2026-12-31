import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** An on/off switch with its text beside it (a checkbox with the role switch). */
export function Switch({ checked, onChange, id, title, className, disabled, children, variant }) {
    return (_jsxs("label", { className: ["switch", className ?? ""].filter(Boolean).join(" "), title: title, "data-variant": variant, children: [_jsx("input", { type: "checkbox", role: "switch", id: id, checked: checked, disabled: disabled, onChange: (event) => onChange(event.target.checked) }), _jsx("span", { children: children })] }));
}
