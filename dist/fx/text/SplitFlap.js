import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { classes, reducedMotion } from "../motion.js";
const DRUM = " ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ0123456789.:-!?";
/** A departure board: every tile flips through the drum until it shows its character. */
export function SplitFlap({ text, length = text.length, speed = 55, className }) {
    const target = Array.from(text.toUpperCase().padEnd(length).slice(0, length));
    const goal = target.join("");
    const [shown, setShown] = useState("");
    const still = reducedMotion();
    const current = Array.from(shown.padEnd(length).slice(0, length));
    const settled = current.join("") === goal;
    useEffect(() => {
        if (still || settled)
            return undefined;
        const timer = setTimeout(() => {
            setShown((value) => Array.from(goal, (wanted, at) => {
                const have = value.padEnd(length).charAt(at);
                if (have === wanted)
                    return have;
                // a character the drum does not carry appears at once
                return DRUM.includes(wanted) ? DRUM.charAt((DRUM.indexOf(have) + 1) % DRUM.length) : wanted;
            }).join(""));
        }, speed);
        return () => clearTimeout(timer);
    }, [shown, goal, speed, still, settled]);
    return (_jsxs("span", { className: classes("fx-flap", className), children: [_jsx("span", { className: "fx-sr", children: text }), (still ? target : current).map((char, at) => (_jsx("span", { className: "fx-tile", "aria-hidden": "true", children: _jsx("span", { children: char }, char) }, at)))] }));
}
