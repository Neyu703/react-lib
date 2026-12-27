import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classNames, numberText } from "./text.js";
// Rows of 5 × 7 dots
const FONT = {
    "0": "01110 10001 10011 10101 11001 10001 01110",
    "1": "00100 01100 00100 00100 00100 00100 01110",
    "2": "01110 10001 00001 00010 00100 01000 11111",
    "3": "11111 00010 00100 00010 00001 10001 01110",
    "4": "00010 00110 01010 10010 11111 00010 00010",
    "5": "11111 10000 11110 00001 00001 10001 01110",
    "6": "00110 01000 10000 11110 10001 10001 01110",
    "7": "11111 00001 00010 00100 01000 01000 01000",
    "8": "01110 10001 10001 01110 10001 10001 01110",
    "9": "01110 10001 10001 01111 00001 00010 01100",
    "-": "00000 00000 00000 11111 00000 00000 00000",
    ".": "00000 00000 00000 00000 00000 01100 01100",
    ",": "00000 00000 00000 00000 01100 00100 01000",
};
const DOTS = Array.from({ length: 35 }, (_, index) => ({ x: index % 5, y: Math.floor(index / 5) }));
const isLit = (char, { x, y }) => FONT[char]?.split(" ")[y]?.[x] === "1";
// Top, upper right, lower right, bottom, lower left, upper left, middle
const SEGMENTS = [
    "M1 0h3l-.6.6h-1.8z",
    "M4.2.2v3.1l-.6-.5V.8z",
    "M4.2 3.7v3.1l-.6-.6v-2z",
    "M1 7h3l-.6-.6h-1.8z",
    "M.8 3.7v3.1l.6-.6v-2z",
    "M.8.2v3.1l.6-.5V.8z",
    "M1.1 3.5l.5-.3h1.8l.5.3-.5.3H1.6z",
];
const LIT_SEGMENTS = {
    "0": "012345",
    "1": "12",
    "2": "01346",
    "3": "01236",
    "4": "1256",
    "5": "02356",
    "6": "023456",
    "7": "012",
    "8": "0123456",
    "9": "012356",
    "-": "6",
};
const PARTICLES = 96;
/** Where a particle rests: spread over the lit dots, a little off the grid, and the same on every drawing. */
function particlePlace(char, index) {
    const lit = DOTS.filter((dot) => isLit(char, dot));
    const { x, y } = lit[index % lit.length] ?? { x: 2, y: 3 };
    // Sunflower pattern per dot, turned a little from dot to dot
    const ring = Math.floor(index / Math.max(1, lit.length));
    const angle = ring * 2.4 + index;
    const reach = 0.18 * Math.sqrt(ring + 0.5);
    return {
        transform: `translate(${(x + 0.5 + Math.cos(angle) * reach).toFixed(2)}px, ${(y + 0.5 + Math.sin(angle) * reach).toFixed(2)}px)`,
        transitionDelay: `calc(var(--motion, 0.2s) * ${((index * 13) % 20) / 20})`,
        opacity: lit.length ? 1 : 0,
    };
}
function Sign({ char, variant }) {
    if (variant === "particles") {
        return Array.from({ length: PARTICLES }, (_, index) => (_jsx("circle", { r: "0.17", style: particlePlace(char, index) }, index)));
    }
    if (variant === "segments") {
        if (char === "." || char === ",")
            return _jsx("circle", { cx: "2.5", cy: "6.6", r: "0.4" });
        return SEGMENTS.map((path, index) => (_jsx("path", { d: path, "data-lit": (LIT_SEGMENTS[char] ?? "").includes(String(index)) }, path)));
    }
    return DOTS.map((dot) => (_jsx("circle", { cx: dot.x + 0.5, cy: dot.y + 0.5, r: "0.38", "data-lit": isLit(char, dot) }, `${dot.x} ${dot.y}`)));
}
/**
 * A number made of lights: a dot matrix, seven segments or a cloud of particles that regroups. Only digits, minus,
 * point and comma can be drawn, so `format` should not add a unit. Sized by the font size around it.
 */
export function DotNumber({ value, variant = "dots", format, locale, className }) {
    const text = numberText(value, { format: { useGrouping: false, ...format }, locale });
    const chars = [...text];
    return (_jsxs("span", { className: classNames("dot-number", `dot-number-${variant}`, className), children: [_jsx("span", { className: "visually-hidden", children: text }), chars.map((char, index) => (_jsx("svg", { viewBox: "0 0 5 7", "aria-hidden": "true", children: _jsx(Sign, { char: char, variant: variant }) }, chars.length - index)))] }));
}
