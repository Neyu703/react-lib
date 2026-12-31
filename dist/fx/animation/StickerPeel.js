import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { classes } from "../motion.js";
const STEP = 16;
/** A sticker whose corner curls up, and that can be picked up and put somewhere else. */
export function StickerPeel({ children, label, className }) {
    const ref = useRef(null);
    const place = useRef({ x: 0, y: 0 });
    const grip = useRef(undefined);
    const [held, setHeld] = useState(false);
    const moveTo = (x, y) => {
        place.current = { x, y };
        ref.current.style.translate = `${x}px ${y}px`;
    };
    const down = (event) => {
        event.currentTarget.setPointerCapture?.(event.pointerId);
        grip.current = { x: event.clientX - place.current.x, y: event.clientY - place.current.y };
        setHeld(true);
    };
    const move = (event) => {
        if (grip.current)
            moveTo(event.clientX - grip.current.x, event.clientY - grip.current.y);
    };
    const drop = () => {
        grip.current = undefined;
        setHeld(false);
    };
    const key = (event) => {
        const by = {
            ArrowLeft: [-STEP, 0],
            ArrowRight: [STEP, 0],
            ArrowUp: [0, -STEP],
            ArrowDown: [0, STEP],
        }[event.key];
        if (!by && event.key !== "Home")
            return;
        event.preventDefault();
        if (by)
            moveTo(place.current.x + by[0], place.current.y + by[1]);
        else
            moveTo(0, 0);
    };
    return (_jsxs("button", { ref: ref, type: "button", className: classes("fx-sticker", held && "fx-held", className), "aria-label": label, onPointerDown: down, onPointerMove: move, onPointerUp: drop, onPointerCancel: drop, onKeyDown: key, children: [_jsx("span", { className: "fx-sticker-face", children: children }), _jsx("span", { className: "fx-sticker-flap", "aria-hidden": "true" })] }));
}
