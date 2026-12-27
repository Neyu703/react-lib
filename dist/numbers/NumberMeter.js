import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ProgressBar } from "../ProgressBar.js";
import { clamp, classNames, clockText, numberText, wrap } from "./text.js";
import { useTween } from "./useTween.js";
const RADIUS = 42;
/** A point on a circle around the middle, 0° is up. */
const onCircle = (degrees, radius) => ({
    x: 50 + Math.sin((degrees * Math.PI) / 180) * radius,
    y: 50 - Math.cos((degrees * Math.PI) / 180) * radius,
});
function Tick({ angle, from, to }) {
    const start = onCircle(angle, from);
    const end = onCircle(angle, to);
    return _jsx("line", { className: "meter-tick", x1: start.x, y1: start.y, x2: end.x, y2: end.y });
}
function Ring({ share, children }) {
    return (_jsxs(_Fragment, { children: [_jsxs("svg", { viewBox: "0 0 100 100", "aria-hidden": "true", children: [_jsx("circle", { className: "meter-track", cx: "50", cy: "50", r: RADIUS }), _jsx("circle", { className: "meter-fill", cx: "50", cy: "50", r: RADIUS, pathLength: "1", strokeDasharray: "1 1", strokeDashoffset: 1 - share, 
                        // A round cap would leave a dot at zero
                        opacity: share > 0 ? 1 : 0 })] }), _jsx("span", { className: "meter-middle", children: children })] }));
}
function Gauge({ share, text }) {
    const arc = "M8 50A42 42 0 0 1 92 50";
    return (_jsxs(_Fragment, { children: [_jsxs("svg", { viewBox: "0 0 100 58", "aria-hidden": "true", children: [_jsx("path", { className: "meter-track", d: arc }), _jsx("path", { className: "meter-fill", d: arc, pathLength: "1", strokeDasharray: "1 1", strokeDashoffset: 1 - share, opacity: share > 0 ? 1 : 0 }), Array.from({ length: 9 }, (_, index) => (_jsx(Tick, { angle: index * 22.5 - 90, from: 32, to: index % 2 ? 34 : 36 }, index))), _jsx("line", { className: "meter-hand", x1: "50", y1: "50", x2: "50", y2: "22", style: { transform: `rotate(${share * 180 - 90}deg)` } }), _jsx("circle", { className: "meter-hub", cx: "50", cy: "50", r: "4" })] }), _jsx("span", { children: text })] }));
}
function Stopwatch({ value, text }) {
    return (_jsxs(_Fragment, { children: [_jsxs("svg", { viewBox: "0 -14 100 114", "aria-hidden": "true", children: [_jsx("path", { className: "meter-case", d: "M50 8V-6M42 -9H58" }), _jsx("circle", { className: "meter-case", cx: "50", cy: "50", r: RADIUS }), Array.from({ length: 12 }, (_, index) => (_jsx(Tick, { angle: index * 30, from: 34, to: 38 }, index))), _jsx("line", { className: "meter-hand", x1: "50", y1: "56", x2: "50", y2: "18", style: { transform: `rotate(${value * 6}deg)` } }), _jsx("circle", { className: "meter-hub", cx: "50", cy: "50", r: "3.5" })] }), _jsx("span", { children: text })] }));
}
function Dial({ value, text }) {
    return (_jsxs(_Fragment, { children: [_jsxs("svg", { viewBox: "0 -10 100 110", "aria-hidden": "true", children: [_jsx("path", { className: "meter-mark", d: "M45 -8H55L50 0z" }), _jsxs("g", { className: "meter-dial", style: { transform: `rotate(${value * -36}deg)` }, children: [_jsx("circle", { cx: "50", cy: "50", r: "46" }), Array.from({ length: 10 }, (_, digit) => (_jsx("text", { x: "50", y: "18", transform: `rotate(${digit * 36} 50 50)`, "data-on": digit === wrap(Math.round(value), 10), children: digit }, digit))), _jsx("circle", { className: "meter-knob", cx: "50", cy: "50", r: "18" })] })] }), _jsx("span", { children: text })] }));
}
/** Ticks to each side of the pointer. */
const REACH = 12;
function Ruler({ value, text, settings }) {
    const shown = useTween(value);
    const first = Math.ceil(shown - REACH);
    return (_jsxs(_Fragment, { children: [_jsx("span", { children: text }), _jsxs("svg", { viewBox: "0 0 120 30", "aria-hidden": "true", children: [Array.from({ length: REACH * 2 }, (_, index) => first + index).map((tick) => {
                        const x = 60 + (tick - shown) * 5;
                        return (_jsxs("g", { opacity: clamp((REACH - Math.abs(tick - shown)) / 4, 0, 1), children: [_jsx("line", { className: "meter-tick", x1: x, y1: "4", x2: x, y2: tick % 5 ? 11 : 15 }), tick % 10 === 0 && (_jsx("text", { x: x, y: "27", children: numberText(tick, { locale: settings.locale }) }))] }, tick));
                    }), _jsx("line", { className: "meter-mark", x1: "60", y1: "1", x2: "60", y2: "18" })] })] }));
}
/**
 * A number together with a picture of its size. `ring` and `progress` write the share in percent, the others the value;
 * `countdown` takes the seconds left and `stopwatch` the seconds gone, the app does the ticking (`useNow`).
 */
export function NumberMeter({ value, label, variant = "ring", min = 0, max = 100, format, locale, className }) {
    const share = max > min ? clamp((value - min) / (max - min), 0, 1) : 0;
    const settings = { format, locale };
    const percent = numberText(share, { format: { style: "percent", ...format }, locale });
    const classes = classNames("number-meter", `number-meter-${variant}`, className);
    const drawing = { value, share, text: numberText(value, settings), settings };
    switch (variant) {
        case "progress":
            return (_jsxs("div", { className: classes, children: [_jsx("span", { "aria-hidden": "true", children: percent }), _jsx(ProgressBar, { value: share * 100, label: label })] }));
        case "ring":
        case "gauge":
            return (_jsx("div", { className: classes, role: "meter", "aria-label": label, "aria-valuemin": min, "aria-valuemax": max, "aria-valuenow": clamp(value, min, max), "aria-valuetext": variant === "ring" ? percent : drawing.text, children: variant === "ring" ? _jsx(Ring, { share: share, children: percent }) : _jsx(Gauge, { ...drawing }) }));
        case "countdown":
            return (_jsx("div", { className: classes, role: "timer", "aria-label": label, children: _jsx(Ring, { share: share, children: drawing.text }) }));
        case "stopwatch":
            return (_jsx("div", { className: classes, role: "timer", "aria-label": label, children: _jsx(Stopwatch, { ...drawing, text: clockText(value) }) }));
        default:
            return (_jsx("div", { className: classes, role: "img", "aria-label": `${label}: ${drawing.text}`, children: variant === "dial" ? _jsx(Dial, { ...drawing }) : _jsx(Ruler, { ...drawing }) }));
    }
}
