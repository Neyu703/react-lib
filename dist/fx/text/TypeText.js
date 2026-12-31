import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { classes, reducedMotion } from "../motion.js";
export function TypeText({ phrases, speed = 60, hold = 1400, caret = true, className }) {
    const [state, setState] = useState({ phrase: 0, length: 0, erasing: false });
    const still = reducedMotion();
    const full = phrases[state.phrase % Math.max(1, phrases.length)] ?? "";
    const characters = Array.from(full);
    const done = !state.erasing && state.length >= characters.length;
    const finished = done && phrases.length < 2;
    useEffect(() => {
        if (still || finished)
            return undefined;
        const delay = done ? hold : state.erasing ? speed / 2 : speed;
        const timer = setTimeout(() => {
            setState(({ phrase, length, erasing }) => {
                if (done)
                    return { phrase, length, erasing: true };
                if (erasing && length === 0)
                    return { phrase: phrase + 1, length: 0, erasing: false };
                return { phrase, length: length + (erasing ? -1 : 1), erasing };
            });
        }, delay);
        return () => clearTimeout(timer);
    }, [state, still, finished, done, hold, speed]);
    return (_jsxs("span", { className: classes("fx-type", className), children: [_jsx("span", { className: "fx-sr", children: phrases.join(", ") }), _jsxs("span", { "aria-hidden": "true", children: [still ? full : characters.slice(0, state.length).join(""), caret && !still && _jsx("span", { className: "fx-caret" })] })] }));
}
