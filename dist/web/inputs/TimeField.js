import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useRef, useState } from "react";
import { popoverPosition } from "./CalendarPopover.js";
import { pad } from "../../shared/dates.js";
import { useDismiss } from "../hooks/useDismiss.js";
import { Wheel } from "./Wheel.js";
const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
/** Time field without free typing: click opens two endless wheels (hours, minutes), so only valid HH:MM values are possible. */
export function TimeField({ value, onChange, name, required, id, disabled }) {
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const [draft, setDraft] = useState({ hour: 0, minute: 0 });
    const rootRef = useRef(null);
    const popoverRef = useRef(null);
    const inputRef = useRef(null);
    const byKeyboard = useRef(false);
    // Opened by keyboard, the hour wheel takes the focus; whenever the popover closes with the focus inside, the input gets it back
    const popover = useCallback((node) => {
        popoverRef.current = node;
        if (byKeyboard.current)
            node.querySelector('[role="spinbutton"]')?.focus({ preventScroll: true });
        return () => {
            if (node.contains(node.ownerDocument.activeElement))
                inputRef.current?.focus({ preventScroll: true });
            popoverRef.current = null;
        };
    }, []);
    const close = useCallback(() => setOpen(false), []);
    useDismiss(open, close, rootRef, popoverRef);
    const toggle = (keyboard = false) => {
        byKeyboard.current = keyboard;
        if (!open && rootRef.current) {
            setPosition(popoverPosition(rootRef.current, 220, 270));
            const match = TIME.exec(value);
            setDraft({ hour: Number(match?.[1] ?? 0), minute: Number(match?.[2] ?? 0) });
        }
        setOpen(!open);
    };
    const update = (next) => {
        setDraft(next);
        onChange(`${pad(next.hour)}:${pad(next.minute)}`);
    };
    return (_jsxs("span", { className: "time-field", ref: rootRef, children: [_jsx("input", { type: "text", id: id, name: name, disabled: disabled, required: required, ref: inputRef, readOnly: true, "aria-haspopup": "dialog", placeholder: " ", autoComplete: "off", value: value, onClick: () => toggle(), onKeyDown: (event) => {
                    if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
                        event.preventDefault();
                        if (!open)
                            toggle(true);
                    }
                } }), _jsx("button", { type: "button", className: "time-toggle", tabIndex: -1, disabled: disabled, "aria-label": "Uhrzeit w\u00E4hlen", "aria-expanded": open, onClick: () => toggle(), children: _jsxs("svg", { viewBox: "0 0 16 16", width: "14", height: "14", "aria-hidden": "true", children: [_jsx("circle", { cx: "8", cy: "8", r: "6.5", fill: "none", stroke: "currentColor", strokeWidth: "1.4" }), _jsx("path", { d: "M8 4.5V8l2.5 1.5", fill: "none", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" })] }) }), open ? (_jsxs("div", { ref: popover, className: "time-popover", role: "dialog", "aria-label": "Uhrzeit w\u00E4hlen", style: position, onClick: (event) => event.preventDefault() /* inside a <label>, a click on a wheel would otherwise be forwarded to the input and toggle the popover */, children: [_jsxs("div", { className: "time-wheels", children: [_jsx("div", { className: "time-band", "aria-hidden": "true" }), _jsx(Wheel, { count: 24, value: draft.hour, label: "Stunde", onSelect: (hour) => {
                                    if (hour !== draft.hour)
                                        update({ ...draft, hour });
                                } }), _jsx("span", { className: "time-colon", "aria-hidden": "true", children: ":" }), _jsx(Wheel, { count: 60, value: draft.minute, label: "Minute", onSelect: (minute) => {
                                    if (minute !== draft.minute)
                                        update({ ...draft, minute });
                                } })] }), _jsxs("div", { className: "calendar-foot", children: [!required && value ? (_jsx("button", { type: "button", onClick: () => {
                                    onChange("");
                                    setOpen(false);
                                }, children: "L\u00F6schen" })) : (_jsx("span", {})), _jsx("button", { type: "button", onClick: () => {
                                    update(draft);
                                    setOpen(false);
                                }, children: "Fertig" })] })] })) : null] }));
}
