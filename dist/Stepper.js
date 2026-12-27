import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { clamp, classNames } from "./numbers/text.js";
import { useChange } from "./numbers/useChange.js";
/** Decimal places of a step, so that 0.1 + 0.2 stays 0.3. */
const decimals = (step) => (String(step).split(".")[1] ?? "").length;
/**
 * A number field between a minus and a plus button. Typing reports on Enter or on leaving the field; what is no number
 * is dropped, what is out of range is moved to the nearest limit.
 */
export function Stepper({ value, onChange, label, id, min = -Infinity, max = Infinity, step = 1, disabled, className, }) {
    const [draft, setDraft] = useState(null);
    const { before = value, run } = useChange(value);
    const report = (next) => {
        const allowed = clamp(next, min, max);
        if (allowed !== value)
            onChange(allowed);
    };
    const typed = Number((draft ?? "").trim().replace(",", ".") || Number.NaN);
    const move = (way) => {
        const start = Number.isFinite(typed) ? typed : value;
        setDraft(null);
        report(Number((start + way * step).toFixed(Math.max(decimals(step), decimals(start)))));
    };
    const commit = () => {
        setDraft(null);
        if (Number.isFinite(typed))
            report(typed);
    };
    return (_jsxs("span", { className: classNames("stepper", className), role: "group", "aria-label": label, children: [_jsx("button", { type: "button", "aria-label": "Weniger", disabled: disabled || value <= min, onClick: () => move(-1), children: _jsx("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: _jsx("path", { d: "M3 8h10" }) }) }), _jsx("input", { id: id, type: "text", inputMode: Number.isInteger(step) && min >= 0 ? "numeric" : "decimal", role: "spinbutton", "aria-label": label, "aria-valuenow": value, "aria-valuemin": Number.isFinite(min) ? min : undefined, "aria-valuemax": Number.isFinite(max) ? max : undefined, autoComplete: "off", disabled: disabled, "data-moved": run > 0 ? `${value > before ? "up" : "down"}-${run % 2}` : undefined, value: draft ?? String(value).replace(".", ","), onChange: (event) => setDraft(event.target.value), onBlur: commit, onKeyDown: (event) => {
                    if (event.key === "Enter")
                        commit();
                    if (event.key === "Escape" && draft !== null) {
                        event.stopPropagation();
                        setDraft(null);
                    }
                    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                        event.preventDefault();
                        move(event.key === "ArrowUp" ? 1 : -1);
                    }
                } }), _jsx("button", { type: "button", "aria-label": "Mehr", disabled: disabled || value >= max, onClick: () => move(1), children: _jsx("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: _jsx("path", { d: "M3 8h10M8 3v10" }) }) })] }));
}
