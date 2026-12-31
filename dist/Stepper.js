import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useRef } from "react";
/** Holding a button waits this long before it repeats, then gets faster down to the minimum interval. */
export const STEPPER_DELAY_MS = 400;
const FIRST_INTERVAL_MS = 120;
const MIN_INTERVAL_MS = 40;
const ACCELERATION = 0.85;
/** Cuts the float noise of repeated decimal steps (0.1 + 0.2). */
const round = (value) => Number(value.toFixed(10));
/** Plus and minus around a value. A press counts at once, holding repeats and speeds up; letting go or sliding off stops.
 *  The value itself is a spinbutton: arrows, page keys, Home and End. */
export function Stepper({ label, value, onChange, min = -Infinity, max = Infinity, step = 1, disabled, id, className, format = String, decreaseLabel = "Weniger", increaseLabel = "Mehr", }) {
    const timer = useRef(undefined);
    const latest = useRef(value);
    latest.current = value;
    const stop = useCallback(() => clearTimeout(timer.current), []);
    useEffect(() => stop, [stop]);
    const set = (next) => {
        const clamped = Math.min(max, Math.max(min, round(next)));
        if (clamped === latest.current)
            return false;
        latest.current = clamped;
        onChange(clamped);
        return true;
    };
    const repeat = (direction, wait, interval) => {
        timer.current = setTimeout(() => {
            if (set(latest.current + direction * step))
                repeat(direction, interval, Math.max(MIN_INTERVAL_MS, interval * ACCELERATION));
        }, wait);
    };
    const button = (direction, name, atLimit) => (_jsx("button", { type: "button", className: "stepper-button", "aria-label": name, title: name, "aria-disabled": atLimit || disabled || undefined, tabIndex: disabled ? -1 : 0, onPointerDown: (event) => {
            if (disabled || event.button > 0)
                return;
            // touch captures the pointer by default, which would swallow pointerleave
            event.currentTarget.releasePointerCapture(event.pointerId);
            stop();
            if (set(latest.current + direction * step))
                repeat(direction, STEPPER_DELAY_MS, FIRST_INTERVAL_MS);
        }, onPointerUp: stop, onPointerLeave: stop, onPointerCancel: stop, onBlur: stop, onContextMenu: (event) => event.preventDefault(), 
        // keyboard and assistive technology click without a pointer (detail 0)
        onClick: (event) => {
            if (!disabled && event.detail === 0)
                set(latest.current + direction * step);
        }, children: _jsx("span", { "aria-hidden": "true", children: direction < 0 ? "−" : "+" }) }));
    const onKeyDown = (event) => {
        const targets = {
            ArrowUp: value + step,
            ArrowDown: value - step,
            PageUp: value + step * 10,
            PageDown: value - step * 10,
            Home: min,
            End: max,
        };
        const target = targets[event.key];
        if (disabled || target === undefined || !Number.isFinite(target))
            return;
        event.preventDefault();
        set(target);
    };
    return (_jsxs("div", { id: id, className: ["stepper", className ?? ""].filter(Boolean).join(" "), "data-disabled": disabled || undefined, children: [button(-1, decreaseLabel, value <= min), _jsx("span", { className: "stepper-value", role: "spinbutton", tabIndex: disabled ? -1 : 0, "aria-label": label, "aria-valuenow": value, "aria-valuemin": Number.isFinite(min) ? min : undefined, "aria-valuemax": Number.isFinite(max) ? max : undefined, "aria-valuetext": format(value), "aria-disabled": disabled || undefined, onKeyDown: onKeyDown, children: format(value) }), button(1, increaseLabel, value >= max)] }));
}
