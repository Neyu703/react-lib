import { jsx as _jsx } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** A list where whatever you point at or tab to stays sharp while the rest steps back. */
export function FocusLens({ items, className }) {
    return (_jsx("ul", { className: classes("fx-focuslens", className), children: items.map((item) => (_jsx("li", { children: item.content }, item.key))) }));
}
