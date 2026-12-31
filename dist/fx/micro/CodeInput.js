import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { classes } from "../motion.js";
/** One-time code in separate slots. It is a single input underneath, so paste, autofill and screen readers work. */
export function CodeInput({ label, value, onChange, onComplete, length = 6, kind = "digits", invalid, disabled, className, }) {
    const [focused, setFocused] = useState(false);
    const clean = (text) => (kind === "digits" ? text.replace(/\D/g, "") : text.replace(/[^\p{L}\p{N}]/gu, "").toUpperCase()).slice(0, length);
    return (_jsxs("div", { className: classes("fx-code", className), "data-invalid": invalid || undefined, "data-disabled": disabled || undefined, "data-complete": value.length === length || undefined, style: { "--fx-slots": length }, children: [_jsx("input", { "aria-label": label, "aria-invalid": invalid || undefined, autoComplete: "one-time-code", inputMode: kind === "digits" ? "numeric" : "text", spellCheck: false, value: value, disabled: disabled, onChange: (event) => {
                    const next = clean(event.target.value);
                    if (next === value)
                        return;
                    onChange(next);
                    if (next.length === length)
                        onComplete?.(next);
                }, onFocus: () => setFocused(true), onBlur: () => setFocused(false), 
                // typing always continues at the end
                onSelect: (event) => event.currentTarget.setSelectionRange(value.length, value.length) }), Array.from({ length }, (_, at) => (_jsx("span", { className: "fx-code-slot", "aria-hidden": "true", "data-active": (focused && at === Math.min(value.length, length - 1)) || undefined, style: { "--fx-at": at }, children: value[at] ? _jsx("b", { children: value[at] }, value[at]) : null }, at)))] }));
}
