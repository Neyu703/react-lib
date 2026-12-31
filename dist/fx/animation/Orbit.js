import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Children } from "react";
import { classes } from "../motion.js";
/** Items that circle a centre and stay upright. Hover and focus hold them still. */
export function Orbit({ children, center, radius = 90, duration = 20, tip = 0, reverse, className, }) {
    const items = Children.toArray(children);
    return (_jsxs("div", { className: classes("fx-orbit", reverse && "fx-reverse", className), style: {
            "--fx-radius": `${radius}px`,
            "--fx-duration": `${duration}s`,
            "--fx-tip": `${tip}deg`,
        }, children: [_jsx("div", { className: "fx-orbit-center", children: center }), _jsx("div", { className: "fx-orbit-ring", children: items.map((item, at) => (_jsx("div", { className: "fx-orbit-item", style: { "--fx-delay": `${(-duration * at) / items.length}s` }, children: _jsx("span", { children: item }) }, at))) })] }));
}
