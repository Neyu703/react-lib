import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { classes } from "../motion.js";
/** Radio buttons whose dot wobbles like jelly when picked. */
export function RadioGroup({ label, options, value, onChange, disabled, className }) {
    const name = useId();
    return (_jsxs("fieldset", { className: classes("fx-radio", className), disabled: disabled, children: [_jsx("legend", { children: label }), options.map(([key, content]) => (_jsxs("label", { children: [_jsx("input", { type: "radio", name: name, value: key, checked: value === key, onChange: () => onChange(key) }), _jsx("span", { children: content })] }, key)))] }));
}
