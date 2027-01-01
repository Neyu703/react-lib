import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { CheckIcon } from "../display/icons.js";
/** A titled block of rows on one shared surface, separated by hairlines. */
export function ListGroup({ title, footer, children, className }) {
    const titleId = useId();
    return (_jsxs("div", { role: "group", className: ["option-group", className].filter(Boolean).join(" "), "aria-labelledby": title ? titleId : undefined, children: [title && _jsx("h3", { id: titleId, children: title }), _jsx("div", { className: "option-group-body", children: children }), footer && _jsx("p", { children: footer })] }));
}
const tile = (icon, color) => icon ? (_jsx("span", { className: "option-row-icon", style: { backgroundColor: color }, "aria-hidden": "true", children: icon })) : null;
/** A row that opens a page, picks a value, does something or only shows a value. */
export function ListRow({ label, value, icon, iconColor, onClick, disabled = false, current = false, trailing }) {
    const isChoice = trailing === "chosen" || trailing === "unchosen";
    const content = (_jsxs(_Fragment, { children: [tile(icon, iconColor), _jsx("span", { className: "option-row-label", children: label }), value !== undefined && _jsx("span", { className: "option-row-value", children: value }), trailing === "page" && _jsx("span", { className: "option-row-open", "aria-hidden": "true" }), trailing === "chosen" && _jsx(CheckIcon, {})] }));
    if (!onClick)
        return _jsx("div", { className: "option-row", children: content });
    return (_jsx("button", { type: "button", className: trailing ? "option-row" : "option-row option-row-action", disabled: disabled, role: isChoice ? "radio" : undefined, "aria-checked": isChoice ? trailing === "chosen" : undefined, "aria-current": current ? "page" : undefined, onClick: () => onClick(), children: content }));
}
/** A row that switches something on or off; the whole row is the target. */
export function SwitchRow({ label, checked, onChange, icon, iconColor, disabled = false }) {
    return (_jsxs("label", { className: "option-row switch", children: [tile(icon, iconColor), _jsx("span", { className: "option-row-label", children: label }), _jsx("input", { type: "checkbox", role: "switch", checked: checked, disabled: disabled, onChange: (event) => onChange(event.target.checked) })] }));
}
