import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AnimatedNumber } from "./AnimatedNumber.js";
import { classNames, numberText } from "./text.js";
const WIDTH = 100;
const HEIGHT = 32;
const EDGE = 4;
/** The course of a number as a small line, with the latest value at its end. */
export function Sparkline({ values, label, format, locale, className }) {
    const first = values[0];
    const last = values.at(-1);
    if (first === undefined || last === undefined)
        return null;
    const settings = { format, locale };
    const lowest = Math.min(...values);
    const spread = Math.max(...values) - lowest;
    const points = values.map((value, index) => ({
        x: values.length > 1 ? EDGE + (index / (values.length - 1)) * (WIDTH - 2 * EDGE) : WIDTH / 2,
        // A flat course runs through the middle
        y: spread > 0 ? HEIGHT - EDGE - ((value - lowest) / spread) * (HEIGHT - 2 * EDGE) : HEIGHT / 2,
    }));
    const line = `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
    const end = points[points.length - 1];
    const start = points[0];
    return (_jsxs("span", { className: classNames("sparkline", className), role: "img", "aria-label": `${label}: von ${numberText(first, settings)} auf ${numberText(last, settings)}`, children: [_jsxs("svg", { viewBox: `0 0 ${WIDTH} ${HEIGHT}`, "aria-hidden": "true", children: [_jsx("path", { className: "sparkline-area", d: `${line}V${HEIGHT}H${start.x.toFixed(1)}z` }), _jsx("path", { className: "sparkline-line", d: line }), _jsx("circle", { r: "2.5", style: { transform: `translate(${end.x.toFixed(1)}px, ${end.y.toFixed(1)}px)` } })] }), _jsx(AnimatedNumber, { value: last, format: format, locale: locale })] }));
}
/** A few bars, each with its number on top. Screen readers get a plain list. */
export function BarLabels({ items, label, highlight, format, locale, className }) {
    const highest = Math.max(0, ...items.map(({ value }) => value));
    return (_jsx("ul", { className: classNames("bar-labels", className), "aria-label": label, children: items.map((item, index) => (_jsxs("li", { "data-highlight": index === highlight, children: [_jsx("span", { className: "bar-labels-name", children: item.label }), _jsx("span", { className: "bar-labels-plot", children: _jsx("span", { className: "bar-labels-bar", style: { height: `${highest > 0 ? (Math.max(0, item.value) / highest) * 100 : 0}%` }, children: _jsx(AnimatedNumber, { value: item.value, variant: "count", format: format, locale: locale }) }) })] }, item.label))) }));
}
