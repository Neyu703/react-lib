import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { classes, useInView } from "../motion.js";
import { ScrambleText } from "./ScrambleText.js";
/** A heading set up like a drawing: corner brackets close in, a measuring line runs under it. */
export function TechText({ text, note, className }) {
    const ref = useRef(null);
    const seen = useInView(ref);
    return (_jsxs("span", { ref: ref, className: classes("fx-tech", seen && "fx-in", className), children: [_jsx(ScrambleText, { text: text, replayOnHover: true }), _jsx("i", { "aria-hidden": "true" }), _jsx("i", { "aria-hidden": "true" }), note !== undefined && _jsx("small", { children: note })] }));
}
