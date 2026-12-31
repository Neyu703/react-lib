import { jsx as _jsx } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** Columns of pictures drifting past each other, up and down in turns. Rests under the pointer. */
export function DriftWall({ label, items, columns = 3, duration = 30, tilted, className }) {
    const lanes = Array.from({ length: columns }, (_, lane) => items.filter((_item, at) => at % columns === lane));
    return (_jsx("div", { className: classes("fx-drift", tilted && "fx-drift-tilted", className), role: "group", "aria-label": label, children: _jsx("div", { className: "fx-drift-plane", children: lanes.map((lane, at) => (_jsx("div", { className: "fx-drift-lane", style: { "--fx-duration": `${duration * (1 + (at % 3) * 0.18)}s` }, children: [false, true].map((copy) => (_jsx("ul", { "aria-hidden": copy || undefined, inert: copy, children: lane.map((item) => (_jsx("li", { "aria-label": item.label, children: item.content }, item.id))) }, String(copy)))) }, at))) }) }));
}
