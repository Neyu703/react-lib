import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { classes, reducedMotion } from "../motion.js";
export const DISCARD_MS = { shred: 900, crumple: 700 };
const STRIPS = 8;
/** Makes a deletion visible: the content goes through the shredder or gets crumpled and tossed. */
export function Discard({ children, gone, onGone, effect = "shred", className }) {
    const done = useRef(onGone);
    done.current = onGone;
    useEffect(() => {
        if (!gone)
            return undefined;
        const timer = setTimeout(() => done.current(), reducedMotion() ? 0 : DISCARD_MS[effect]);
        return () => clearTimeout(timer);
    }, [gone, effect]);
    const shredding = gone && effect === "shred" && !reducedMotion();
    return (_jsxs("div", { className: classes("fx-discard", className), "data-effect": effect, "data-gone": gone || undefined, inert: gone, style: { "--fx-time": `${DISCARD_MS[effect]}ms`, "--fx-strips": STRIPS }, children: [_jsx("div", { className: "fx-discard-content", "data-cut": shredding || undefined, children: children }), shredding
                ? Array.from({ length: STRIPS }, (_, at) => (_jsx("div", { className: "fx-discard-strip", "aria-hidden": "true", style: { "--fx-at": at }, children: children }, at)))
                : null] }));
}
