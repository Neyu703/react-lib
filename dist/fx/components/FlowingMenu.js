import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** Which edge the pointer crossed: -1 top, 1 bottom. */
const edge = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    return event.clientY < box.top + box.height / 2 ? -1 : 1;
};
/** Big rows; a band of running text slides in from the edge the pointer came through and leaves the same way. */
export function FlowingMenu({ label, entries, className }) {
    const from = (event) => event.currentTarget.style.setProperty("--fx-from", String(edge(event)));
    return (_jsx("nav", { className: classes("fx-flow", className), "aria-label": label, children: _jsx("ul", { children: entries.map((entry) => (_jsx("li", { children: _jsxs("button", { type: "button", className: "fx-plain", "aria-label": entry.label, style: { "--fx-tone": entry.tone }, onPointerEnter: from, onPointerLeave: from, onClick: entry.onSelect, children: [_jsx("span", { children: entry.label }), _jsx("span", { className: "fx-flow-band", "aria-hidden": "true", children: _jsx("span", { children: Array.from({ length: 8 }, (_, at) => (_jsxs("b", { children: [entry.label, " ", entry.detail ?? "•"] }, at))) }) })] }) }, entry.id))) }) }));
}
