import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { classes, reducedMotion } from "../motion.js";
/** How far the track gives way past an end, in px. */
const GIVE = 36;
/** A range input with a springy look. The native input does the work, so keys, touch and screen readers just work. */
export function ElasticSlider({ label, value, onChange, min = 0, max = 100, step = 1, disabled, variant = "elastic", start, end, format = String, className, }) {
    const ref = useRef(null);
    const fraction = max > min ? (Math.min(max, Math.max(min, value)) - min) / (max - min) : 0;
    const pull = (event) => {
        if (!event.buttons || variant !== "elastic" || disabled || reducedMotion())
            return;
        const box = event.currentTarget.getBoundingClientRect();
        const past = Math.max(box.left - event.clientX, 0) || Math.min(box.right - event.clientX, 0);
        // The further out, the harder it gets
        const give = Math.sign(past) * GIVE * (1 - Math.exp(-Math.abs(past) / 90));
        ref.current.style.setProperty("--fx-pull", `${(-give).toFixed(1)}px`);
        ref.current.dataset.pull = give > 0 ? "start" : give < 0 ? "end" : "";
    };
    const release = () => {
        ref.current.style.removeProperty("--fx-pull");
        delete ref.current.dataset.pull;
    };
    return (_jsxs("div", { ref: ref, className: classes("fx-slider", `fx-slider-${variant}`, className), "data-disabled": disabled || undefined, style: { "--fx-value": fraction }, children: [start !== undefined ? _jsx("span", { className: "fx-slider-start", children: start }) : null, _jsxs("span", { className: "fx-slider-body", children: [_jsx("span", { className: "fx-slider-track", "aria-hidden": "true", children: _jsx("span", { className: "fx-slider-fill" }) }), _jsxs("span", { className: "fx-slider-knobs", "aria-hidden": "true", children: [_jsx("i", {}), variant === "liquid" ? _jsx("i", {}) : null] }), _jsx("output", { "aria-hidden": "true", children: format(value) }), _jsx("input", { type: "range", "aria-label": label, "aria-valuetext": format(value), min: min, max: max, step: step, value: value, disabled: disabled, onChange: (event) => onChange(Number(event.target.value)), onPointerMove: pull, onPointerUp: release, onPointerCancel: release })] }), end !== undefined ? _jsx("span", { className: "fx-slider-end", children: end }) : null] }));
}
