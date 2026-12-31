import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { classes } from "../motion.js";
const BARS = 32;
/** A slider with one or two thumbs whose bars swell around them. Native range inputs, so keys and touch just work. */
export function Slider({ label, value, onChange, min = 0, max = 100, step = 1, format = String, thumbLabels = ["von", "bis"], disabled, className, }) {
    const [active, setActive] = useState(null);
    const values = typeof value === "number" ? [value] : value;
    const share = (of) => (max > min ? (of - min) / (max - min) : 0);
    const low = values.length > 1 ? share(values[0]) : 0;
    const high = share(values[values.length - 1]);
    const change = (at, next) => {
        if (typeof value === "number")
            return onChange(next);
        const pair = [value[0], value[1]];
        pair[at] = at === 0 ? Math.min(next, pair[1]) : Math.max(next, pair[0]);
        onChange(pair);
    };
    return (_jsxs("div", { className: classes("fx-slider", className), "data-active": active === null ? undefined : true, "data-disabled": disabled || undefined, style: { "--fx-low": low, "--fx-high": high }, children: [_jsxs("div", { className: "fx-slider-head", children: [_jsx("span", { children: label }), _jsx("output", { children: values.map(format).join(" – ") })] }), _jsxs("div", { className: "fx-slider-track", children: [_jsx("span", { className: "fx-slider-bars", "aria-hidden": "true", children: Array.from({ length: BARS }, (_, at) => {
                            const spot = at / (BARS - 1);
                            const near = Math.max(0, ...values.map((of) => 1 - Math.abs(spot - share(of)) * 7));
                            return _jsx("i", { "data-on": (spot >= low && spot <= high) || undefined, style: { "--fx-near": near } }, at);
                        }) }), values.map((of, at) => (_jsx("input", { type: "range", className: "fx-slider-input", "aria-label": values.length > 1 ? `${label} ${thumbLabels[at]}` : label, "aria-valuetext": format(of), min: min, max: max, step: step, value: of, disabled: disabled, 
                        // two thumbs on the same spot: the one that can still move away stays on top
                        style: { zIndex: values.length > 1 && at === 0 && share(of) > 0.5 ? 2 : undefined }, onChange: (event) => change(at, Number(event.target.value)), onPointerDown: () => setActive(at), onPointerUp: () => setActive(null), onPointerCancel: () => setActive(null) }, at)))] })] }));
}
