import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { classes, useInView } from "../motion.js";
const DIGITS = "0123456789";
/** Every digit sits on a wheel and rolls to its new place; the other characters stay where they are. */
export function RollingNumber({ value, format = String, className }) {
    const ref = useRef(null);
    const seen = useInView(ref);
    const text = format(value);
    return (_jsxs("span", { ref: ref, className: classes("fx-rolling", className), children: [_jsx("span", { className: "fx-sr", children: text }), _jsx("span", { "aria-hidden": "true", children: Array.from(text, (char, at) => {
                    const digit = DIGITS.indexOf(char);
                    // keyed from the right, so that the ones column stays the ones column when a digit is added
                    const key = text.length - at;
                    if (digit < 0)
                        return _jsx("span", { children: char }, `c${key}`);
                    return (_jsx("span", { className: "fx-wheel", children: _jsx("span", { style: { "--fx-digit": seen ? digit : 0, "--fx-delay": `${at * 45}ms` }, children: Array.from(DIGITS, (entry) => (_jsx("span", { children: entry }, entry))) }) }, key));
                }) })] }));
}
