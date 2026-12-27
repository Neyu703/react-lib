import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { AnimatedNumber } from "./AnimatedNumber.js";
import { clamp, classNames, numberText } from "./text.js";
import { useChange } from "./useChange.js";
/** A reduced price next to the former one. Without a reduction only the price is shown. */
export function PriceDrop({ before, value, currency = "EUR", locale, className }) {
    const format = { style: "currency", currency };
    const reduced = value < before;
    return (_jsxs("span", { className: classNames("price-drop", className), children: [reduced && (_jsxs("del", { children: [_jsx("span", { className: "visually-hidden", children: "Vorher " }), numberText(before, { format, locale })] }, before)), _jsxs("span", { className: reduced ? "price-drop-now" : undefined, children: [reduced && _jsx("span", { className: "visually-hidden", children: "Jetzt " }), _jsx(AnimatedNumber, { value: value, format: format, locale: locale })] })] }));
}
/** A key figure with its change below. Arrow and sign carry the direction, the colour only judges it. */
export function DeltaBadge({ value, delta, good = "up", format, locale, className }) {
    const way = delta > 0 ? "up" : delta < 0 ? "down" : "same";
    const tone = way === "same" ? "neutral" : way === good ? "ok" : "fail";
    const change = numberText(delta, {
        format: { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" },
        locale,
    });
    return (_jsxs("span", { className: classNames("delta-badge", className), children: [_jsx(AnimatedNumber, { value: value, variant: "count", format: format, locale: locale }), _jsxs("span", { className: "delta-badge-change", "data-tone": tone, children: [way !== "same" && _jsx("span", { className: "number-arrow", "data-way": way, "aria-hidden": "true" }), change] }, change)] }));
}
const STAR = "M8 1.2l2.1 4.3 4.7.7-3.4 3.3.8 4.7L8 12l-4.2 2.2.8-4.7L1.2 6.2l4.7-.7z";
const Stars = ({ count }) => (_jsx("svg", { viewBox: `0 0 ${count * 16} 16`, "aria-hidden": "true", children: Array.from({ length: count }, (_, index) => (_jsx("path", { d: STAR, transform: `translate(${index * 16} 0)` }, index))) }));
/** An average rating as a number and stars, which fill up to the exact share. Shows only, it takes no input. */
export function Rating({ value, max = 5, label = "Bewertung", locale, className }) {
    const format = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
    return (_jsxs("span", { className: classNames("rating", className), role: "img", "aria-label": `${label}: ${numberText(value, { format, locale })} von ${max}`, children: [_jsx(AnimatedNumber, { value: value, variant: "count", format: format, locale: locale }), _jsxs("span", { className: "rating-stars", children: [_jsx(Stars, { count: max }), _jsx("span", { style: { clipPath: `inset(0 ${100 - clamp(value / max, 0, 1) * 100}% 0 0)` }, children: _jsx(Stars, { count: max }) })] })] }));
}
/** A heart that toggles, with its count. Pairs with `useOptimistic`. */
export function LikeButton({ liked, count, onToggle, label = "Gefällt mir", disabled, locale, className, }) {
    return (_jsxs("button", { type: "button", className: classNames("like-button", className), "aria-label": `${label}: ${numberText(count, { locale })}`, "aria-pressed": liked, disabled: disabled, onClick: () => onToggle(!liked), children: [_jsx("svg", { viewBox: "0 0 16 16", "aria-hidden": "true", children: _jsx("path", { d: "M8 13.8C3.5 10.7 1.8 8.5 1.8 6.1A3.2 3.2 0 0 1 8 4.9a3.2 3.2 0 0 1 6.2 1.2c0 2.4-1.7 4.6-6.2 7.7z" }) }), _jsx(AnimatedNumber, { value: count, locale: locale })] }));
}
/** A count on the corner of an icon. It is gone at zero and pops when the count changes. */
export function CountBadge({ count, label, max = 99, children, className }) {
    const { run } = useChange(count);
    return (_jsxs("span", { className: classNames("count-badge", className), children: [children, count > 0 && (_jsxs("span", { className: "count-badge-count", children: [_jsx("span", { "aria-hidden": "true", children: count > max ? `${max}+` : count }), _jsx("span", { className: "visually-hidden", children: label })] }, run))] }));
}
