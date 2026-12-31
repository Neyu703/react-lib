import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useState } from "react";
const TEXTS = {
    invalid: "Bitte eine Zahl eingeben.",
    range: (min, max) => max === Infinity ? `Mindestens ${min}.` : min === -Infinity ? `Höchstens ${max}.` : `Zwischen ${min} und ${max}.`,
    required: "Bitte ausfüllen.",
};
/**
 * "1.234,5", "1,5" and "1.5" as a number, else null. With a comma, dots separate thousands; a single dot alone is the
 * decimal separator.
 */
export function parseNumber(text) {
    const bare = text.replace(/\s/g, "");
    if (/^[+-]?\d{1,3}(\.\d{3})+,\d*$/.test(bare))
        return Number(bare.replaceAll(".", "").replace(",", "."));
    return /^[+-]?(\d+([.,]\d*)?|[.,]\d+)$/.test(bare) ? Number(bare.replace(",", ".")) : null;
}
/** A field to type a number in, with a unit and limits. Arrow up and down change it by `step`. */
export function NumberField({ label, value, onChange, min = -Infinity, max = Infinity, step = 1, unit, locale = "de-DE", required, disabled, id, className, texts = TEXTS, }) {
    const own = useId();
    const field = id ?? own;
    const show = (number) => number === null ? "" : number.toLocaleString(locale, { useGrouping: false, maximumFractionDigits: 10 });
    const read = (raw) => {
        const number = parseNumber(raw);
        return number !== null && number >= min && number <= max ? number : null;
    };
    const [text, setText] = useState(() => show(value));
    const [left, setLeft] = useState(false);
    // A value set by the app replaces the text; the echo of what was just typed does not ("1," stays "1,")
    useEffect(() => {
        if (value !== read(text))
            setText(show(value));
    }, [value]);
    const problem = !text.trim()
        ? required
            ? texts.required
            : ""
        : parseNumber(text) === null
            ? texts.invalid
            : read(text) === null
                ? texts.range(min, max)
                : "";
    const message = left ? problem : "";
    const type = (raw) => {
        setText(raw);
        const next = read(raw);
        if (next !== value)
            onChange(next);
    };
    const onKeyDown = (event) => {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown")
            return;
        event.preventDefault();
        const from = parseNumber(text) ?? 0;
        const next = Number((from + (event.key === "ArrowUp" ? step : -step)).toFixed(10));
        type(show(Math.min(max, Math.max(min, next))));
    };
    return (_jsxs("div", { className: ["number-field", className ?? ""].filter(Boolean).join(" "), children: [_jsx("label", { htmlFor: field, children: label }), _jsxs("span", { className: "number-field-box", "data-invalid": message ? true : undefined, children: [_jsx("input", { id: field, type: "text", inputMode: "decimal", autoComplete: "off", value: text, required: required, disabled: disabled, "aria-invalid": message ? true : undefined, "aria-describedby": `${own}-unit ${own}-error`, onChange: (event) => type(event.target.value), onKeyDown: onKeyDown, onBlur: () => {
                            setLeft(true);
                            const number = read(text);
                            if (number !== null)
                                setText(show(number));
                        } }), _jsx("span", { id: `${own}-unit`, className: "number-field-unit", children: unit })] }), _jsx("span", { id: `${own}-error`, className: "number-field-error", role: "alert", children: message })] }));
}
