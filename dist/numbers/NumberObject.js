import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AnimatedNumber } from "./AnimatedNumber.js";
import { clamp, classNames } from "./text.js";
// Pips by their place in a 3 × 3 grid
const PIPS = {
    1: [4],
    2: [2, 6],
    3: [2, 4, 6],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
};
function Dice({ value }) {
    const pips = PIPS[value];
    return (_jsxs("svg", { viewBox: "0 0 30 30", "aria-hidden": "true", children: [_jsx("rect", { width: "30", height: "30", rx: "6" }), Array.from({ length: 9 }, (_, place) => (_jsx("circle", { cx: 7 + (place % 3) * 8, cy: 7 + Math.floor(place / 3) * 8, r: "2.6", "data-lit": pips?.includes(place) }, place)))] }, value));
}
function Abacus({ value }) {
    return (_jsxs("svg", { viewBox: "0 0 100 40", "aria-hidden": "true", children: [_jsx("path", { d: "M3 2V38M97 2V38M3 12H97M3 28H97" }), [Math.floor(value / 10), value % 10].map((count, row) => Array.from({ length: 10 }, (_, bead) => {
                const counted = bead >= 10 - count;
                return (_jsx("rect", { "data-lit": counted, width: "6", height: "11", rx: "3", y: row * 16 + 6.5, style: { transform: `translateX(${5 + bead * 6.8 + (counted ? 22 : 0)}px)` } }, `${row} ${bead}`));
            }))] }));
}
function Tally({ value }) {
    return Array.from({ length: Math.ceil(value / 5) }, (_, group) => (_jsx("svg", { viewBox: "0 0 24 20", "aria-hidden": "true", children: Array.from({ length: Math.min(5, value - group * 5) }, (_mark, mark) => (_jsx("path", { pathLength: "1", d: mark === 4 ? "M1 16L23 4" : `M${4.5 + mark * 5} 2V18`, "data-lit": mark === 4 }, mark))) }, group)));
}
/** A small number as a thing: a die, an abacus, tally marks, a calendar sheet or the floor display of a lift. */
export function NumberObject({ value, label, variant = "dice", caption, className }) {
    const limits = { dice: [1, 6], abacus: [0, 99], tally: [0, 100], calendar: [0, 99], elevator: [-Infinity, Infinity] };
    const [min, max] = limits[variant];
    const whole = clamp(Math.round(value), min, max);
    return (_jsxs("span", { className: classNames("number-object", `number-object-${variant}`, className), role: "img", "aria-label": `${label}: ${[whole, caption].filter((part) => part !== undefined).join(" ")}`, children: [variant === "dice" && _jsx(Dice, { value: whole }), variant === "abacus" && _jsx(Abacus, { value: whole }), variant === "tally" && _jsx(Tally, { value: whole }), variant === "calendar" && (_jsxs(_Fragment, { children: [_jsx("span", { className: "number-object-head", children: caption }), _jsx(AnimatedNumber, { value: whole, variant: "flip" })] })), variant === "elevator" && _jsx(AnimatedNumber, { value: whole, variant: "push" })] }));
}
/** Two scores on flip cards; the leading side is underlined. */
export function Scoreboard({ home, away, homeLabel = "Heim", awayLabel = "Gast", className }) {
    return (_jsxs("span", { className: classNames("scoreboard", className), role: "group", children: [_jsxs("span", { "data-leading": home > away, children: [_jsx("small", { children: homeLabel }), _jsx(AnimatedNumber, { value: home, variant: "flip" })] }), _jsx("span", { "aria-hidden": "true", children: ":" }), _jsxs("span", { "data-leading": away > home, children: [_jsx("small", { children: awayLabel }), _jsx(AnimatedNumber, { value: away, variant: "flip" })] })] }));
}
