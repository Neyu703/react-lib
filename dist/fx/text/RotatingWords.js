import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { classes, reducedMotion } from "../motion.js";
/** One word replaces the other: the old one leaves upwards while the new one rises. The width is that of the longest word. */
export function RotatingWords({ words, hold = 2000, className }) {
    const [index, setIndex] = useState(0);
    const count = words.length;
    useEffect(() => {
        if (count < 2 || reducedMotion())
            return undefined;
        const timer = setInterval(() => setIndex((at) => (at + 1) % count), hold);
        return () => clearInterval(timer);
    }, [count, hold]);
    const current = index % Math.max(1, count);
    const previous = (current - 1 + count) % Math.max(1, count);
    return (_jsxs("span", { className: classes("fx-rotate", className), children: [_jsx("span", { className: "fx-sr", children: words.join(", ") }), words.map((word, at) => (_jsx("span", { "aria-hidden": "true", className: classes(at === current && "fx-current", at === previous && at !== current && "fx-gone"), children: Array.from(word, (char, position) => (_jsx("span", { style: { transitionDelay: `${position * 22}ms` }, children: char === " " ? "\u00a0" : char }, position))) }, word)))] }));
}
