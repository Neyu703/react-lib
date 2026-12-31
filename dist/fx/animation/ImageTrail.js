import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { classes, reducedMotion } from "../motion.js";
const MOST = 12;
/** Pictures drop along the way of the pointer, drift on in its direction and fade. */
export function ImageTrail({ images, children, spacing = 80, className }) {
    const [drops, setDrops] = useState([]);
    const last = useRef(undefined);
    const count = useRef(0);
    const move = (event) => {
        if (!images.length || reducedMotion())
            return;
        const box = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - box.left;
        const y = event.clientY - box.top;
        const from = (last.current ??= { x, y });
        const dx = x - from.x;
        const dy = y - from.y;
        if (Math.hypot(dx, dy) < spacing)
            return;
        last.current = { x, y };
        const id = count.current++;
        setDrops((all) => [...all.slice(1 - MOST), { id, x, y, dx: dx / 2, dy: dy / 2, tilt: ((id * 37) % 21) - 10 }]);
    };
    return (_jsxs("div", { className: classes("fx-image-trail", className), onPointerMove: move, onPointerLeave: () => (last.current = undefined), children: [children, drops.map((drop) => (_jsx("img", { src: images[drop.id % images.length], alt: "", "aria-hidden": "true", style: {
                    left: drop.x,
                    top: drop.y,
                    "--fx-dx": `${drop.dx}px`,
                    "--fx-dy": `${drop.dy}px`,
                    "--fx-tilt": `${drop.tilt}deg`,
                }, onAnimationEnd: () => setDrops((all) => all.filter((other) => other.id !== drop.id)) }, drop.id)))] }));
}
