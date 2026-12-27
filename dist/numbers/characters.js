import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { wrap } from "./text.js";
import { useChange } from "./useChange.js";
import { useTween } from "./useTween.js";
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const isDigit = (char) => char >= "0" && char <= "9";
/** One digit as a wheel. It keeps turning the way the number moves, so 9 → 0 is one step and not nine back. */
function Column({ digit, direction, turns, stretch }) {
    const [wheel, setWheel] = useState({ digit, position: digit });
    if (wheel.digit !== digit) {
        const way = wrap((digit - wheel.digit) * direction, 10) + turns * 10;
        setWheel({ digit, position: wheel.position + way * direction });
    }
    const shown = wrap(useTween(wheel.position, stretch), 10);
    return (_jsx("span", { className: "number-column", children: _jsx("span", { style: { transform: `translateY(${(-shown / DIGITS.length) * 100}%)` }, children: DIGITS.map((each, index) => (_jsx("span", { children: each }, index))) }) }));
}
/** One character on a split-flap card: the upper half falls and uncovers the new character. */
function FlipCard({ char }) {
    const { before = char, run } = useChange(char);
    return (_jsxs("span", { className: "number-flip", children: [_jsx("span", { className: "number-flip-top", children: char }), _jsx("span", { className: "number-flip-bottom", children: before }), run > 0 && (_jsxs(_Fragment, { children: [_jsx("span", { className: "number-flip-top number-flip-falling", children: before }), _jsx("span", { className: "number-flip-bottom number-flip-landing", children: char })] }))] }, run));
}
/** The old content leaves while the new one arrives in the same place; how, is up to the CSS of the variant. */
export function Swap({ children, direction, delay = 0 }) {
    const { before, run } = useChange(children);
    const style = { "--number-way": direction, "--number-delay": delay };
    return (_jsxs("span", { className: "number-swap", style: style, children: [before !== undefined && (_jsx("span", { className: "number-leaving", children: before }, `${run} old`)), _jsx("span", { className: before === undefined ? undefined : "number-arriving", children: children }, run)] }));
}
/**
 * Draws a written number character by character. Places are counted from the right, so the ones stay the ones when the
 * number gets longer.
 */
export function Characters({ text, direction, variant, }) {
    const chars = [...text];
    const draw = (char, index) => {
        if (variant === "stagger") {
            return (_jsx(Swap, { direction: direction, delay: index, children: char }));
        }
        if (!isDigit(char))
            return char;
        if (variant === "flip")
            return _jsx(FlipCard, { char: char });
        const slot = variant === "slot";
        // The reels of a slot machine stop one after the other
        return (_jsx(Column, { digit: Number(char), direction: direction, turns: slot ? 1 : 0, stretch: slot ? 4 + index * 1.5 : 3 }));
    };
    return chars.map((char, index) => (_jsx("span", { className: isDigit(char) ? "number-digit" : "number-sign", children: draw(char, index) }, `${chars.length - index}${isDigit(char) || variant === "stagger" ? "" : char}`)));
}
