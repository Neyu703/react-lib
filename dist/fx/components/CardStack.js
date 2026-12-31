import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { classes, reducedMotion } from "../motion.js";
/** How far a card has to be dragged to count as thrown, in px. */
const THROW_PX = 80;
/** Cards on top of each other; the front one goes to the back by dragging, tapping "next" or the arrow keys. */
export function CardStack({ label, cards, variant = "pile", autoPlay, onChange, nextLabel = "Nächste Karte", className, }) {
    const [top, setTop] = useState(0);
    const [gone, setGone] = useState();
    const [resting, setResting] = useState(false);
    const start = useRef(null);
    const count = cards.length;
    const front = count ? top % count : 0;
    const next = (side = 1) => {
        if (count < 2)
            return;
        const leaving = cards[front];
        setGone({ id: leaving.id, side });
        setTop(front + 1);
        onChange?.(cards[(front + 1) % count].id);
    };
    useEffect(() => {
        if (!autoPlay || resting || reducedMotion())
            return undefined;
        const timer = setTimeout(next, autoPlay);
        return () => clearTimeout(timer);
    });
    const drag = (event) => {
        if (!start.current)
            return;
        const card = event.currentTarget;
        card.style.setProperty("--fx-dx", `${event.clientX - start.current.x}px`);
        card.style.setProperty("--fx-dy", `${event.clientY - start.current.y}px`);
        card.dataset.dragging = "";
    };
    const release = (event, throwable) => {
        if (!start.current)
            return;
        const dx = event.clientX - start.current.x;
        start.current = null;
        const card = event.currentTarget;
        card.style.removeProperty("--fx-dx");
        card.style.removeProperty("--fx-dy");
        delete card.dataset.dragging;
        if (throwable && Math.abs(dx) > THROW_PX)
            next(Math.sign(dx));
    };
    const keys = (event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft")
            return;
        event.preventDefault();
        next(event.key === "ArrowRight" ? 1 : -1);
    };
    return (_jsxs("div", { className: classes("fx-stack", `fx-stack-${variant}`, className), role: "group", "aria-label": label, onKeyDown: keys, onPointerEnter: () => setResting(true), onPointerLeave: () => setResting(false), onFocus: () => setResting(true), onBlur: () => setResting(false), children: [_jsx("div", { className: "fx-stack-cards", children: cards.map((card, at) => {
                    const depth = (at - front + count) % count;
                    const thrown = gone?.id === card.id && depth === count - 1;
                    return (_jsx("article", { className: classes("fx-stack-card", thrown && "fx-thrown"), "aria-label": card.label, "aria-hidden": depth > 0, inert: depth > 0, style: { "--fx-depth": depth, "--fx-tilt": `${((at * 7) % 11) - 5}deg`, "--fx-side": gone?.side ?? 1, zIndex: count - depth }, onAnimationEnd: () => setGone(undefined), onPointerDown: (event) => {
                            if (depth > 0 || event.button > 0)
                                return;
                            start.current = { x: event.clientX, y: event.clientY };
                            event.currentTarget.setPointerCapture(event.pointerId);
                        }, onPointerMove: drag, onPointerUp: (event) => release(event, true), onPointerCancel: (event) => release(event, false), children: card.content }, card.id));
                }) }), _jsx("button", { type: "button", className: "fx-stack-next fx-plain", onClick: () => next(), disabled: count < 2, children: nextLabel })] }));
}
