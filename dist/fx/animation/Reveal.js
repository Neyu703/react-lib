import { jsx as _jsx } from "react/jsx-runtime";
import { useRef } from "react";
import { classes, useInView } from "../motion.js";
/** Fades its content in once it is on screen. */
export function Reveal({ children, from = "below", delay = 0, className }) {
    const ref = useRef(null);
    const seen = useInView(ref);
    return (_jsx("div", { ref: ref, className: classes("fx-reveal", `fx-from-${from}`, seen && "fx-in", className), style: { "--fx-delay": `${delay}ms` }, children: children }));
}
