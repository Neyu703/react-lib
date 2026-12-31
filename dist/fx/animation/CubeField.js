import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { classes, reducedMotion } from "../motion.js";
/** A field of cubes that turn towards the pointer and send a wave on a press. Decoration only. */
export function CubeField({ columns = 8, rows = 5, reach = 3, className }) {
    const root = useRef(null);
    useEffect(() => {
        const field = root.current;
        if (reducedMotion())
            return undefined;
        const cubes = Array.from(field.querySelectorAll(".fx-cube"));
        const timers = [];
        const cellAt = (event) => {
            const box = field.getBoundingClientRect();
            return {
                x: ((event.clientX - box.left) / (box.width || 1)) * columns - 0.5,
                y: ((event.clientY - box.top) / (box.height || 1)) * rows - 0.5,
            };
        };
        const tilt = (at) => {
            cubes.forEach((cube, index) => {
                const dx = at ? (index % columns) - at.x : 0;
                const dy = at ? Math.floor(index / columns) - at.y : 0;
                const near = at ? Math.max(0, 1 - Math.hypot(dx, dy) / reach) : 0;
                cube.style.setProperty("--fx-turn-x", `${-dy * near * 55}deg`);
                cube.style.setProperty("--fx-turn-y", `${dx * near * 55}deg`);
                cube.style.setProperty("--fx-glow", near.toFixed(2));
            });
        };
        const move = (event) => tilt(cellAt(event));
        const leave = () => tilt(null);
        const wave = (event) => {
            const at = cellAt(event);
            cubes.forEach((cube, index) => {
                const distance = Math.hypot((index % columns) - at.x, Math.floor(index / columns) - at.y);
                cube.classList.remove("fx-wave");
                timers.push(setTimeout(() => cube.classList.add("fx-wave"), distance * 55));
            });
        };
        field.addEventListener("pointermove", move);
        field.addEventListener("pointerleave", leave);
        field.addEventListener("pointerdown", wave);
        return () => {
            timers.forEach(clearTimeout);
            field.removeEventListener("pointermove", move);
            field.removeEventListener("pointerleave", leave);
            field.removeEventListener("pointerdown", wave);
        };
    }, [columns, rows, reach]);
    return (_jsx("div", { ref: root, className: classes("fx-cubes", className), "aria-hidden": "true", style: { "--fx-columns": columns, "--fx-rows": rows }, children: Array.from({ length: columns * rows }, (_, at) => (_jsxs("span", { className: "fx-cube", children: [_jsx("i", {}), _jsx("i", {}), _jsx("i", {})] }, at))) }));
}
