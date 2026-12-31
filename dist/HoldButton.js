import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useRef, useState } from "react";
/** How long the click alternative waits before it disarms itself. */
export const HOLD_ARMED_MS = 4000;
/** A button that only acts when held; it fills meanwhile and letting go cancels. For consequential actions.
 *  Who cannot hold clicks once and then presses the separate confirm button, so a double click never passes. */
export function HoldButton({ onConfirm, children, durationMs = 1200, disabled, className, hint = "Gedrückt halten zum Bestätigen", confirmLabel = "Bestätigen", }) {
    const [holding, setHolding] = useState(false);
    const [armed, setArmed] = useState(false);
    const timer = useRef(undefined);
    /** Set by a completed hold, so the click that follows the release does not arm the alternative. */
    const completed = useRef(false);
    const release = useCallback(() => {
        clearTimeout(timer.current);
        setHolding(false);
    }, []);
    useEffect(() => release, [release]);
    useEffect(() => {
        if (!armed)
            return undefined;
        const timeout = setTimeout(() => setArmed(false), HOLD_ARMED_MS);
        return () => clearTimeout(timeout);
    }, [armed]);
    const hold = () => {
        if (disabled)
            return;
        release();
        completed.current = false;
        setHolding(true);
        timer.current = setTimeout(() => {
            completed.current = true;
            setHolding(false);
            setArmed(false);
            onConfirm();
        }, durationMs);
    };
    const isKey = (key) => key === " " || key === "Enter";
    return (_jsxs("span", { className: ["hold", className ?? ""].filter(Boolean).join(" "), onKeyDown: (event) => {
            if (event.key === "Escape" && armed) {
                event.preventDefault();
                event.stopPropagation();
                setArmed(false);
            }
        }, onBlur: (event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
                setArmed(false);
        }, children: [_jsx("button", { type: "button", className: "button button-danger-outline hold-button", "data-holding": holding || undefined, style: { "--hold-duration": `${durationMs}ms` }, title: hint, "aria-description": hint, disabled: disabled, onPointerDown: (event) => {
                    if (event.button > 0)
                        return;
                    event.currentTarget.releasePointerCapture(event.pointerId);
                    hold();
                }, onPointerUp: release, onPointerLeave: release, onPointerCancel: release, onBlur: release, onContextMenu: (event) => event.preventDefault(), onKeyDown: (event) => {
                    if (!isKey(event.key))
                        return;
                    event.preventDefault(); // no native click: a short press arms on keyup
                    if (!event.repeat)
                        hold();
                }, onKeyUp: (event) => {
                    if (!isKey(event.key))
                        return;
                    event.preventDefault();
                    release();
                    if (!completed.current)
                        setArmed(true);
                    completed.current = false;
                }, onClick: () => {
                    if (!completed.current)
                        setArmed(true);
                    completed.current = false;
                }, children: children }), armed ? (_jsx("button", { type: "button", className: "button button-danger hold-confirm", onClick: () => {
                    setArmed(false);
                    onConfirm();
                }, children: confirmLabel })) : null] }));
}
