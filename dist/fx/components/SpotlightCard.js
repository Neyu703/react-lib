import { jsx as _jsx } from "react/jsx-runtime";
import { classes, reducedMotion } from "../motion.js";
/** A card with a light under the pointer, optionally leaning towards it. */
export function SpotlightCard({ tilt = 0, className, children, ...rest }) {
    const move = (event) => {
        const card = event.currentTarget;
        const box = card.getBoundingClientRect();
        const x = event.clientX - box.left;
        const y = event.clientY - box.top;
        card.style.setProperty("--fx-x", `${x}px`);
        card.style.setProperty("--fx-y", `${y}px`);
        if (!tilt || event.pointerType !== "mouse" || reducedMotion())
            return;
        card.style.setProperty("--fx-tilt-x", `${(0.5 - y / (box.height || 1)) * tilt}deg`);
        card.style.setProperty("--fx-tilt-y", `${(x / (box.width || 1) - 0.5) * tilt}deg`);
    };
    const leave = (event) => {
        event.currentTarget.style.removeProperty("--fx-tilt-x");
        event.currentTarget.style.removeProperty("--fx-tilt-y");
    };
    return (_jsx("div", { ...rest, className: classes("fx-spotlight", className), onPointerMove: move, onPointerLeave: leave, children: children }));
}
