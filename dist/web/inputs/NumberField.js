import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { parseNumber, useNumberText } from "../../shared/number.js";
export { parseNumber } from "../../shared/number.js";
/** A field to type a number in, with a unit and limits. Arrow up and down change it by `step`. */
export function NumberField({ label, value, onChange, min = -Infinity, max = Infinity, step = 1, unit, locale = "de-DE", required, disabled, id, className, texts, }) {
    const own = useId();
    const field = id ?? own;
    const { text, message, show, type, leave } = useNumberText({ value, onChange, min, max, locale, required, texts });
    const onKeyDown = (event) => {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown")
            return;
        event.preventDefault();
        const from = parseNumber(text) ?? 0;
        const next = Number((from + (event.key === "ArrowUp" ? step : -step)).toFixed(10));
        type(show(Math.min(max, Math.max(min, next))));
    };
    return (_jsxs("div", { className: ["number-field", className ?? ""].filter(Boolean).join(" "), children: [_jsx("label", { htmlFor: field, children: label }), _jsxs("span", { className: "number-field-box", "data-invalid": message ? true : undefined, children: [_jsx("input", { id: field, type: "text", inputMode: "decimal", autoComplete: "off", value: text, required: required, disabled: disabled, "aria-invalid": message ? true : undefined, "aria-describedby": `${own}-unit ${own}-error`, onChange: (event) => type(event.target.value), onKeyDown: onKeyDown, onBlur: leave }), _jsx("span", { id: `${own}-unit`, className: "number-field-unit", children: unit })] }), _jsx("span", { id: `${own}-error`, className: "number-field-error", role: "alert", children: message })] }));
}
