import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { classes } from "../motion.js";
/** Pull the stub this far to tear it off. */
const TEAR_PX = 70;
/** A ticket whose stub is torn off by dragging it away, or by pressing it. */
export function TearTicket({ children, stubLabel, torn, onTear, className }) {
    const [pull, setPull] = useState(0);
    const start = useRef(null);
    const dragged = useRef(false);
    const stop = () => {
        start.current = null;
        setPull(0);
    };
    return (_jsxs("div", { className: classes("fx-ticket", className), "data-torn": torn || undefined, "data-pulling": pull > 0 || undefined, style: { "--fx-pull": pull / TEAR_PX }, children: [_jsx("div", { className: "fx-ticket-body", children: children }), _jsx("button", { type: "button", className: "fx-ticket-stub fx-plain", disabled: torn, onPointerDown: (event) => {
                    dragged.current = false;
                    if (event.button > 0)
                        return;
                    event.currentTarget.setPointerCapture(event.pointerId);
                    start.current = event.clientX;
                }, onPointerMove: (event) => {
                    if (start.current === null)
                        return;
                    const next = Math.max(0, event.clientX - start.current);
                    if (next > 4)
                        dragged.current = true;
                    if (next < TEAR_PX)
                        return setPull(next);
                    stop();
                    onTear();
                }, onPointerUp: stop, onPointerCancel: stop, onClick: () => {
                    if (!dragged.current)
                        onTear();
                    dragged.current = false;
                }, children: stubLabel })] }));
}
