import { jsx as _jsx } from "react/jsx-runtime";
import { classes } from "../motion.js";
/**
 * A slanted wall of cards: the rows drift against each other and give way to the pointer. It
 * holds still while something inside has the focus and with reduced motion.
 */
export function TileWall({ items, rows = 3, duration = 40, tilt = -12, className }) {
    const follow = (event) => {
        const box = event.currentTarget.getBoundingClientRect();
        const x = box.width ? (event.clientX - box.left) / box.width - 0.5 : 0;
        event.currentTarget.style.setProperty("--fx-wall-x", x.toFixed(3));
    };
    const lines = Array.from({ length: Math.max(1, rows) }, (_, row) => items.filter((_item, index) => index % Math.max(1, rows) === row));
    const style = { "--fx-wall-tilt": `${tilt}deg`, "--fx-wall-time": `${duration}s` };
    return (_jsx("div", { className: classes("fx-wall", className), style: style, onPointerMove: follow, onPointerLeave: (event) => event.currentTarget.style.removeProperty("--fx-wall-x"), children: _jsx("div", { className: "fx-wall-plane", children: lines.map((line, row) => (_jsx("div", { className: "fx-wall-row", children: _jsx("div", { className: "fx-wall-track", children: [false, true].map((copy) => (_jsx("ul", { "aria-hidden": copy || undefined, inert: copy || undefined, children: line.map((item, index) => (_jsx("li", { children: item }, index))) }, String(copy)))) }) }, row))) }) }));
}
