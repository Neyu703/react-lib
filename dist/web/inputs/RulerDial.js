import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { RULER_GAP, TAP_SLOP, rulerKey, ticksAround, useRulerDial } from "../../shared/useRulerDial.js";
import { reducedMotion } from "../../effects/ticker.js";
import { motionMs } from "../hooks/useFlip.js";
/** From this wheel delta on an event is one notch; smaller ones add up to it. */
const WHEEL_STEP = 40;
/** Reduced motion, or the app has switched the motion off (without the lib tokens `--motion` is undefined). */
const isStill = () => reducedMotion() || (motionMs() === 0 && getComputedStyle(document.documentElement).getPropertyValue("--motion") !== "");
/**
 * A number ruler under a fixed needle: swipe it, and it coasts on and locks into a number; the needle leans with the
 * speed. Also: click on a number, sideways scrolling, arrow keys, Page up/down, Home and End.
 */
export function RulerDial({ label, value, onChange, min = 0, max = 100, step = 1, major = 10, disabled = false, id, format = String, }) {
    const dial = useRulerDial({ value, onChange, min, max, step, isStill });
    const ref = useRef(null);
    const start = useRef(null);
    const moved = useRef(false);
    const wheel = useRef(0);
    const latest = useRef({ dial, disabled });
    latest.current = { dial, disabled };
    // Only sideways scrolling (trackpad, or Shift with the wheel) is ours; the page keeps the vertical one
    useEffect(() => {
        const element = ref.current;
        const onWheel = (event) => {
            const delta = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
            if (latest.current.disabled || Math.abs(delta) <= (event.shiftKey ? 0 : Math.abs(event.deltaY)))
                return;
            event.preventDefault();
            const notch = Math.abs(delta) >= WHEEL_STEP;
            wheel.current = notch ? Math.sign(delta) * WHEEL_STEP : wheel.current + delta;
            const steps = Math.trunc(wheel.current / WHEEL_STEP);
            if (steps === 0)
                return;
            wheel.current -= steps * WHEEL_STEP;
            latest.current.dial.nudge(steps);
        };
        element.addEventListener("wheel", onWheel, { passive: false });
        return () => element.removeEventListener("wheel", onWheel);
    }, []);
    const chosen = dial.valueAt(Math.round(dial.position));
    return (_jsxs("div", { ref: ref, id: id, className: "ruler-dial", role: "slider", tabIndex: disabled ? -1 : 0, "aria-label": label, "aria-valuenow": chosen, "aria-valuemin": min, "aria-valuemax": dial.valueAt(dial.last), "aria-valuetext": format(chosen), "aria-disabled": disabled || undefined, onKeyDown: (event) => {
            if (!disabled && rulerKey(dial, event.key))
                event.preventDefault();
        }, onPointerDown: (event) => {
            if (disabled || event.button > 0)
                return;
            event.currentTarget.setPointerCapture(event.pointerId);
            start.current = event.clientX;
            moved.current = false;
            dial.grab();
        }, onPointerMove: (event) => {
            if (start.current === null)
                return;
            const dx = event.clientX - start.current;
            moved.current ||= Math.abs(dx) > TAP_SLOP;
            if (moved.current)
                dial.drag(dx);
        }, onPointerUp: (event) => {
            if (start.current === null)
                return;
            start.current = null;
            if (moved.current)
                return dial.release();
            const box = event.currentTarget.getBoundingClientRect();
            dial.tap(event.clientX - box.left - box.width / 2);
        }, 
        // The browser took the gesture over to scroll the page
        onPointerCancel: () => {
            if (start.current === null)
                return;
            start.current = null;
            dial.release();
        }, children: [_jsx("span", { className: "ruler-dial-value", "aria-hidden": "true", children: format(chosen) }), _jsxs("span", { className: "ruler-dial-scale", "aria-hidden": "true", children: [ticksAround(dial.position, dial.last).map((index) => (_jsx("span", { className: "ruler-dial-tick", "data-major": index % major === 0 || undefined, style: { transform: `translateX(${(index - dial.position) * RULER_GAP}px)` }, children: index % major === 0 ? _jsx("span", { children: format(dial.valueAt(index)) }) : null }, index))), _jsx("span", { className: "ruler-dial-needle", style: { rotate: `${dial.lean * 20}deg` } })] })] }));
}
