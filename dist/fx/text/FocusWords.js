import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { classes, reducedMotion } from "../motion.js";
/** A frame glides from word to word; the rest of the sentence steps out of focus. Pointing at a word takes it over. */
export function FocusWords({ text, hold = 1600, className }) {
    const words = text.split(/\s+/).filter(Boolean);
    const [index, setIndex] = useState(0);
    const [held, setHeld] = useState(false);
    const box = useRef(null);
    const frame = useRef(null);
    const current = index % Math.max(1, words.length);
    useEffect(() => {
        if (held || reducedMotion())
            return undefined;
        const timer = setInterval(() => setIndex((at) => at + 1), hold);
        return () => clearInterval(timer);
    }, [held, hold]);
    useLayoutEffect(() => {
        const word = box.current.querySelectorAll(".fx-focus-word")[current];
        if (!word)
            return;
        const style = frame.current.style;
        style.translate = `${word.offsetLeft}px ${word.offsetTop}px`;
        style.width = `${word.offsetWidth}px`;
        style.height = `${word.offsetHeight}px`;
    }, [current, text]);
    return (_jsxs("span", { ref: box, className: classes("fx-focus-words", className), onPointerLeave: () => setHeld(false), children: [_jsx("span", { className: "fx-sr", children: text }), words.map((word, at) => (_jsx("span", { "aria-hidden": "true", className: classes("fx-focus-word", at === current && "fx-current"), onPointerEnter: () => {
                    setHeld(true);
                    setIndex(at);
                }, children: word }, at))), _jsx("span", { ref: frame, className: "fx-focus-frame", "aria-hidden": "true" })] }));
}
