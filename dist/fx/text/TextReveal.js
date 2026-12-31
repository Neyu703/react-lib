import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { classes, useInView } from "../motion.js";
/** Text that comes in part by part once it is on screen. Screen readers get the plain sentence. */
export function TextReveal({ text, by = "word", variant = "rise", stagger = 40, className }) {
    const ref = useRef(null);
    const seen = useInView(ref);
    let index = 0;
    return (_jsxs("span", { ref: ref, className: classes("fx-reveal-text", `fx-${variant}`, seen && "fx-in", className), children: [_jsx("span", { className: "fx-sr", children: text }), _jsx("span", { "aria-hidden": "true", children: text.split(/(\s+)/).map((word, at) => /^\s*$/.test(word) ? (word) : (_jsx("span", { className: "fx-word", children: (by === "char" ? Array.from(word) : [word]).map((part) => (_jsx("span", { className: "fx-part", style: { "--fx-delay": `${index++ * stagger}ms` }, children: part }, index))) }, at))) })] }));
}
