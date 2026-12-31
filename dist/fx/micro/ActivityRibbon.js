import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { classes } from "../motion.js";
/** A strip of bars over time that grow in one after another. Point at it or use the arrow keys to read a bar. */
export function ActivityRibbon({ label, points, format = String, className }) {
    const [at, setAt] = useState(null);
    const last = points.length - 1;
    const top = Math.max(1, ...points.map((point) => point.value));
    const shown = points[at ?? last];
    const text = shown ? `${shown.label}: ${format(shown.value)}` : "Keine Daten";
    const key = (event) => {
        const from = at ?? last;
        const next = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: last }[event.key];
        if (next === undefined || !shown)
            return;
        event.preventDefault();
        setAt(Math.min(last, Math.max(0, next)));
    };
    return (_jsxs("div", { className: classes("fx-ribbon", className), children: [_jsxs("div", { className: "fx-ribbon-head", children: [_jsx("span", { children: label }), _jsx("output", { children: text })] }), _jsx("div", { className: "fx-ribbon-bars", role: "slider", tabIndex: 0, "aria-label": label, "aria-valuemin": 0, "aria-valuemax": Math.max(0, last), "aria-valuenow": Math.max(0, at ?? last), "aria-valuetext": text, "data-pointed": at === null ? undefined : true, onKeyDown: key, onPointerLeave: () => setAt(null), onBlur: () => setAt(null), children: points.map((point, index) => (_jsx("span", { onPointerEnter: () => setAt(index), "data-active": index === at || undefined, children: _jsx("i", { style: { "--fx-share": point.value / top, "--fx-at": index } }) }, point.label))) })] }));
}
