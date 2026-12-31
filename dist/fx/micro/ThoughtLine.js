import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useState } from "react";
import { classes } from "../motion.js";
import { Chevron } from "./icons.js";
/** One line that tells what an assistant is thinking about; it opens to show the whole way. */
export function ThoughtLine({ steps, thinking, doneLabel = (seconds) => `${seconds} s nachgedacht`, className }) {
    const id = useId();
    const [open, setOpen] = useState(false);
    const [seconds, setSeconds] = useState(0);
    useEffect(() => {
        if (!thinking)
            return undefined;
        const start = performance.now();
        setSeconds(0);
        const timer = setInterval(() => setSeconds(Math.floor((performance.now() - start) / 1000)), 250);
        return () => clearInterval(timer);
    }, [thinking]);
    const line = thinking ? (steps[steps.length - 1] ?? "Denkt nach") : doneLabel(seconds);
    return (_jsxs("div", { className: classes("fx-thought", className), "data-thinking": thinking || undefined, "data-open": open || undefined, children: [_jsxs("button", { type: "button", className: "fx-plain", "aria-expanded": open, "aria-controls": id, onClick: () => setOpen(!open), children: [_jsx("span", { className: "fx-thought-line", "aria-live": "polite", children: line }, line), thinking ? _jsxs("span", { className: "fx-thought-time", children: [seconds, " s"] }) : null, _jsx(Chevron, {})] }), _jsx("div", { className: "fx-thought-more", id: id, inert: !open, children: _jsx("ol", { children: steps.map((step, at) => (_jsx("li", { "data-current": (thinking && at === steps.length - 1) || undefined, children: step }, `${at}-${step}`))) }) })] }));
}
