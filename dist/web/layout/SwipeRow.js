import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useLayoutEffect, useRef, useState } from "react";
/** A drag starts after this distance, so taps and vertical scrolling stay untouched. */
const START_PX = 10;
/** A flick faster than this (px per ms) opens or closes regardless of the distance. */
const FLING = 0.4;
/** How much of the pull beyond the actions still moves the row (rubber band). */
const STRETCH = 0.3;
/** A list row whose actions slide in from the end: it follows the finger and snaps open or shut.
 *  The same actions open with the button at the end of the row; Escape closes them. */
export function SwipeRow({ actions, children, toggleLabel = "Aktionen", className }) {
    const [open, setOpen] = useState(false);
    /** How far the finger has pulled the row, or null while it rests. */
    const [drag, setDrag] = useState(null);
    const tray = useRef(null);
    const start = useRef(null);
    const width = () => tray.current.offsetWidth;
    const [openWidth, setOpenWidth] = useState(0);
    useLayoutEffect(() => {
        setOpenWidth(width());
    }, [open, actions]);
    const onPointerDown = (event) => {
        if (event.button > 0)
            return;
        // in right-to-left layouts the actions sit on the left and the row moves right
        const sign = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
        start.current = { x: event.clientX, y: event.clientY, from: open ? width() : 0, sign, time: event.timeStamp, last: event.clientX };
    };
    const onPointerMove = (event) => {
        const origin = start.current;
        if (!origin)
            return;
        const dx = (origin.x - event.clientX) * origin.sign;
        if (drag === null) {
            if (Math.abs(dx) < START_PX || Math.abs(dx) < Math.abs(event.clientY - origin.y))
                return;
            event.currentTarget.setPointerCapture(event.pointerId);
        }
        origin.last = event.clientX;
        origin.time = event.timeStamp;
        const pulled = Math.max(0, origin.from + dx);
        setDrag(pulled > width() ? width() + (pulled - width()) * STRETCH : pulled);
    };
    const finish = (event) => {
        const origin = start.current;
        start.current = null;
        if (!origin || drag === null)
            return;
        const speed = ((origin.last - event.clientX) * origin.sign) / Math.max(1, event.timeStamp - origin.time);
        setOpen(Math.abs(speed) > FLING ? speed > 0 : drag > width() / 2);
        setDrag(null);
    };
    return (_jsxs("div", { className: ["swipe-row", className ?? ""].filter(Boolean).join(" "), "data-open": open || undefined, style: { "--swipe-width": `${openWidth}px` }, "data-dragging": drag === null ? undefined : true, onKeyDown: (event) => {
            if (event.key !== "Escape" || !open)
                return;
            event.preventDefault();
            event.stopPropagation();
            setOpen(false);
        }, children: [_jsxs("div", { className: "swipe-row-content", onPointerDown: onPointerDown, onPointerMove: onPointerMove, onPointerUp: finish, onPointerCancel: finish, 
                // the row gives way from the end, its start and the text stay where they are
                style: drag === null ? undefined : { marginInlineEnd: drag }, children: [_jsx("div", { className: "swipe-row-body", children: children }), _jsx("button", { type: "button", className: "swipe-row-toggle", "aria-label": toggleLabel, title: toggleLabel, "aria-expanded": open, onClick: () => setOpen(!open), children: _jsx("span", { "aria-hidden": "true", children: "\u22EF" }) })] }), _jsx("div", { ref: tray, className: "swipe-row-actions", children: actions.map((action) => (_jsx("button", { type: "button", className: "swipe-row-action", "data-tone": action.tone ?? "neutral", onClick: () => {
                        setOpen(false);
                        action.onSelect();
                    }, children: action.label }, action.label))) })] }));
}
