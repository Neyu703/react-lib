import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef, useState } from "react";
import { classes, reducedMotion } from "../motion.js";
import { useWarp } from "./useWarp.js";
/** Pointer travel that counts as one slide, in px. */
const SWIPE_PX = 120;
/** Shortest way from the current position to a slide, going round. */
const around = (value, count) => {
    const rest = ((value % count) + count) % count;
    return rest > count / 2 ? rest - count : rest;
};
/** An endless carousel: drag, swipe, arrow keys, buttons and dots. The variant only changes how it looks. */
export function Carousel({ label, slides, variant = "slide", autoPlay, onChange, previousLabel = "Zurück", nextLabel = "Weiter", className, }) {
    // Counts on past the ends, so the ring keeps turning the same way
    const [position, setPosition] = useState(0);
    const [drag, setDrag] = useState(0);
    const [resting, setResting] = useState(false);
    const start = useRef(null);
    const moved = useRef(false);
    const before = useRef(new Map());
    const count = slides.length;
    const active = count ? ((position % count) + count) % count : 0;
    const warp = `fx-warp-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
    const view = useRef(null);
    const map = useRef(null);
    useWarp(variant === "morph", warp, position, drag, view, map);
    const go = (next) => {
        if (count < 2 || next === position)
            return;
        setPosition(next);
        onChange?.(slides[((next % count) + count) % count].id);
    };
    useEffect(() => {
        if (!autoPlay || resting || reducedMotion())
            return undefined;
        const timer = setTimeout(() => go(position + 1), autoPlay);
        return () => clearTimeout(timer);
    });
    const down = (event) => {
        if (event.button > 0)
            return;
        start.current = event.clientX;
        moved.current = false;
    };
    const move = (event) => {
        if (start.current === null)
            return;
        const travel = event.clientX - start.current;
        if (!moved.current && Math.abs(travel) < 8)
            return;
        if (!moved.current)
            event.currentTarget.setPointerCapture(event.pointerId);
        moved.current = true;
        setDrag(travel / SWIPE_PX);
    };
    const end = (keep) => {
        if (start.current === null)
            return;
        start.current = null;
        setDrag(0);
        // A short flick already turns one slide, a long drag several
        if (keep && moved.current)
            go(position - Math.sign(drag) * Math.ceil(Math.abs(drag) - 0.25));
    };
    const keys = (event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft")
            return;
        event.preventDefault();
        go(position + (event.key === "ArrowRight" ? 1 : -1));
    };
    return (_jsxs("div", { className: classes("fx-carousel", `fx-carousel-${variant}`, drag !== 0 && "fx-dragging", className), role: "group", "aria-roledescription": "carousel", "aria-label": label, onKeyDown: keys, onPointerEnter: () => setResting(true), onPointerLeave: () => setResting(false), onFocus: () => setResting(true), onBlur: () => setResting(false), children: [variant === "morph" ? (_jsx("svg", { className: "fx-carousel-filter", width: "0", height: "0", "aria-hidden": "true", children: _jsxs("filter", { id: warp, x: "-10%", y: "-10%", width: "120%", height: "120%", children: [_jsx("feTurbulence", { type: "fractalNoise", baseFrequency: "0.008 0.02", numOctaves: "2", seed: "4", result: "noise" }), _jsx("feDisplacementMap", { ref: map, in: "SourceGraphic", in2: "noise", scale: "0", xChannelSelector: "R", yChannelSelector: "G" })] }) })) : null, _jsx("div", { ref: view, className: "fx-carousel-view", tabIndex: 0, onPointerDown: down, onPointerMove: move, onPointerUp: () => end(true), onPointerCancel: () => end(false), children: _jsx("ul", { className: "fx-carousel-track", style: { "--fx-turn": position - drag, "--fx-count": count }, children: slides.map((slide, at) => {
                        const offset = around(at - active, count) + drag;
                        // A slide that changes sides must not fly across the others
                        const jumps = Math.abs(offset - (before.current.get(slide.id) ?? offset)) > 1.5;
                        before.current.set(slide.id, offset);
                        const current = at === active;
                        return (_jsx("li", { className: classes("fx-slide", jumps && "fx-jump"), "aria-roledescription": "slide", "aria-label": slide.label, "aria-current": current || undefined, style: {
                                "--fx-o": offset,
                                "--fx-abs": Math.abs(offset),
                                "--fx-at": at,
                            }, onClick: () => {
                                if (!current && !moved.current)
                                    go(position + around(at - active, count));
                            }, children: _jsx("div", { className: "fx-slide-content", inert: !current, children: slide.content }) }, slide.id));
                    }) }) }), _jsxs("div", { className: "fx-carousel-controls", children: [_jsx("button", { type: "button", className: "fx-plain", "aria-label": previousLabel, disabled: count < 2, onClick: () => go(position - 1), children: "\u2039" }), _jsx("span", { className: "fx-carousel-dots", children: slides.map((slide, at) => (_jsx("button", { type: "button", className: "fx-plain fx-dot", "aria-label": slide.label, "aria-current": at === active || undefined, onClick: () => go(position + around(at - active, count)) }, slide.id))) }), _jsx("button", { type: "button", className: "fx-plain", "aria-label": nextLabel, disabled: count < 2, onClick: () => go(position + 1), children: "\u203A" })] }), _jsx("span", { className: "fx-sr", role: "status", children: autoPlay && !resting ? "" : slides[active]?.label })] }));
}
