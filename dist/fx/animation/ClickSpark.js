import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { classes, reducedMotion } from "../motion.js";
/** Sparks fly from the point of a press. */
export function ClickSpark({ children, count = 8, reach = 24, className }) {
    const [bursts, setBursts] = useState([]);
    const next = useRef(0);
    const press = (event) => {
        if (reducedMotion())
            return;
        const box = event.currentTarget.getBoundingClientRect();
        const burst = { id: next.current++, x: event.clientX - box.left, y: event.clientY - box.top };
        setBursts((all) => [...all, burst]);
    };
    return (_jsxs("span", { className: classes("fx-spark-area", className), onPointerDown: press, children: [children, bursts.map((burst) => (_jsx("span", { className: "fx-burst", "aria-hidden": "true", style: { left: burst.x, top: burst.y, "--fx-reach": `${reach}px` }, onAnimationEnd: () => setBursts((all) => all.filter((other) => other.id !== burst.id)), children: Array.from({ length: count }, (_, at) => (_jsx("i", { style: { rotate: `${(360 / count) * at}deg` } }, at))) }, burst.id)))] }));
}
