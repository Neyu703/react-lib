import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { classes, useInView } from "../motion.js";
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** Every letter has its own window in which other letters slide past until it arrives. */
export function ShuffleText({ text, turns = 4, replayOnHover, className }) {
    const ref = useRef(null);
    const seen = useInView(ref);
    const [run, setRun] = useState(0);
    return (_jsxs("span", { ref: ref, className: classes("fx-shuffle", seen && "fx-in", className), onPointerEnter: replayOnHover ? () => setRun(run + 1) : undefined, children: [_jsx("span", { className: "fx-sr", children: text }), Array.from(text, (char, at) => (_jsxs("span", { className: "fx-shuffle-window", "aria-hidden": "true", children: [_jsx("span", { children: char === " " ? "\u00a0" : char }), char !== " " && (_jsxs("span", { style: { "--fx-turns": turns, "--fx-delay": `${at * 45}ms` }, children: [Array.from({ length: turns }, (_, turn) => (_jsx("span", { children: LETTERS.charAt((at * 7 + turn * 11 + 3) % LETTERS.length) }, turn))), _jsx("span", { children: char })] }))] }, `${run}-${at}`)))] }));
}
