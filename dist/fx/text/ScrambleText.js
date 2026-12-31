import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { animate, classes, reducedMotion, useInView } from "../motion.js";
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789#%&*+=?";
/** Random characters that settle into the text from left to right. */
export function ScrambleText({ text, glyphs = GLYPHS, duration = 800, replayOnHover, className }) {
    const ref = useRef(null);
    const seen = useInView(ref);
    const [shown, setShown] = useState(text);
    const [run, setRun] = useState(0);
    useEffect(() => {
        if (!seen || reducedMotion()) {
            setShown(text);
            return undefined;
        }
        return animate((elapsed) => {
            const settled = Math.floor((elapsed / duration) * text.length);
            setShown(Array.from(text, (char, at) => at < settled || char === " " ? char : glyphs.charAt(Math.floor(Math.random() * glyphs.length))).join(""));
            return settled < text.length;
        });
    }, [seen, text, glyphs, duration, run]);
    return (_jsxs("span", { ref: ref, className: classes("fx-scramble", className), onPointerEnter: replayOnHover ? () => setRun((n) => n + 1) : undefined, children: [_jsx("span", { className: "fx-sr", children: text }), _jsx("span", { "aria-hidden": "true", children: shown })] }));
}
