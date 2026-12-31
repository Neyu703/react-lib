import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { classes } from "../motion.js";
const compact = (value) => value.toLocaleString("de-DE", { notation: "compact", maximumFractionDigits: 1 });
/** A stacked bar of what fills a budget, e.g. a model's context. Pointing at a legend entry lights its part. */
export function ContextMeter({ label, parts, capacity, format = compact, warnAt = 0.85, className }) {
    const [lit, setLit] = useState(null);
    const used = parts.reduce((sum, part) => sum + part.value, 0);
    const share = capacity > 0 ? used / capacity : 1;
    const level = share >= 1 ? "full" : share >= warnAt ? "high" : "ok";
    const summary = `${format(used)} von ${format(capacity)}`;
    return (_jsxs("div", { className: classes("fx-context", className), "data-level": level, "data-lit": lit === null ? undefined : true, children: [_jsxs("div", { className: "fx-context-head", children: [_jsx("span", { children: label }), _jsx("output", { children: summary })] }), _jsx("div", { className: "fx-context-bar", role: "meter", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": capacity, "aria-valuenow": Math.min(used, capacity), "aria-valuetext": summary, children: parts.map((part, at) => (_jsx("i", { "data-part": at % 4, "data-lit": lit === part.label || undefined, style: { "--fx-share": part.value / Math.max(capacity, used) } }, part.label))) }), _jsx("ul", { children: parts.map((part, at) => (_jsxs("li", { tabIndex: 0, onPointerEnter: () => setLit(part.label), onPointerLeave: () => setLit(null), onFocus: () => setLit(part.label), onBlur: () => setLit(null), children: [_jsx("i", { "data-part": at % 4, "aria-hidden": "true" }), part.label, " ", _jsx("b", { children: format(part.value) })] }, part.label))) })] }));
}
