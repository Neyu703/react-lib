import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from "../motion.js";
const SHAPES = {
    circle: _jsx("circle", { cx: "50", cy: "50", r: "42" }),
    rounded: _jsx("rect", { x: "10", y: "10", width: "80", height: "80", rx: "18" }),
    triangle: _jsx("path", { d: "M50 10 92 84H8Z" }),
};
/** An outline that is soft everywhere except around the pointer, where it comes into focus. */
export function BlurShape({ children, shape = "circle", className }) {
    const move = (event) => {
        const box = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--fx-x", `${event.clientX - box.left}px`);
        event.currentTarget.style.setProperty("--fx-y", `${event.clientY - box.top}px`);
    };
    return (_jsxs("div", { className: classes("fx-blur-shape", className), onPointerMove: move, onPointerDown: move, children: [["fx-soft", "fx-sharp"].map((layer) => (_jsx("svg", { className: layer, viewBox: "0 0 100 100", "aria-hidden": "true", focusable: "false", children: SHAPES[shape] }, layer))), _jsx("div", { children: children })] }));
}
