import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { classes, reducedMotion } from "../motion.js";
import { Check, Cross, Plane } from "./icons.js";
import { useAction } from "./useAction.js";
/** How far a sling must be pulled to fire, and how far it gives at most, in pixels. */
const FIRE_PX = 40;
const MAX_PX = 64;
/** A send button that shows where the message went: it takes off, then lands as a tick or a cross. */
export function SendButton({ onSend, label = "Senden", busyLabel = "Wird gesendet", doneLabel = "Gesendet", errorLabel = "Nicht gesendet", variant = "plane", disabled, className, }) {
    const [state, run] = useAction(onSend);
    const [pull, setPull] = useState(null);
    const origin = useRef(null);
    /** Set by a drag, so the click that follows the release does not send on its own. */
    const dragged = useRef(false);
    const text = { idle: label, busy: busyLabel, done: doneLabel, error: errorLabel }[state];
    const stretch = pull ? Math.hypot(pull.x, pull.y) : 0;
    const offset = (event) => {
        const x = event.clientX - origin.current.x;
        const y = event.clientY - origin.current.y;
        const scale = Math.min(1, MAX_PX / Math.max(1, Math.hypot(x, y)));
        return { x: x * scale, y: y * scale };
    };
    const stop = () => {
        origin.current = null;
        setPull(null);
    };
    return (_jsxs("button", { type: "button", className: classes("fx-send fx-plain", className), "data-state": state, "data-variant": variant, "data-pulling": pull ? (stretch >= FIRE_PX ? "ready" : "true") : undefined, "aria-busy": state === "busy", disabled: disabled, style: pull ? { translate: `${pull.x}px ${pull.y}px` } : undefined, onPointerDown: (event) => {
            dragged.current = false;
            if (variant !== "sling" || state !== "idle" || event.button > 0 || reducedMotion())
                return;
            origin.current = { x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
        }, onPointerMove: (event) => {
            if (!origin.current)
                return;
            const next = offset(event);
            if (!dragged.current && Math.hypot(next.x, next.y) < 6)
                return;
            dragged.current = true;
            setPull(next);
        }, onPointerUp: (event) => {
            if (!origin.current)
                return;
            const { x, y } = offset(event);
            const fire = dragged.current && Math.hypot(x, y) >= FIRE_PX;
            stop();
            if (fire)
                run();
        }, onPointerCancel: stop, onClick: () => {
            if (!dragged.current)
                run();
            dragged.current = false;
        }, children: [_jsx("span", { className: "fx-send-icon", "aria-hidden": "true", children: state === "done" ? _jsx(Check, {}) : state === "error" ? _jsx(Cross, {}) : _jsx(Plane, {}) }, state), _jsx("span", { className: "fx-send-label", "aria-live": "polite", children: text }, `${state}-label`)] }));
}
