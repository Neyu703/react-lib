import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cloneElement, useEffect, useId, useRef, useState } from "react";
import { classes } from "../motion.js";
/** After a tip closed, the next one within this time opens at once. */
export const WARM_MS = 400;
let warmUntil = 0;
/** A tooltip that waits before it shows, but answers at once while you move from one button to the next. */
export function WarmTooltip({ content, children, side = "top", delayMs = 500, className }) {
    const id = useId();
    const [shown, setShown] = useState(null);
    const timer = useRef(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    const open = () => {
        clearTimeout(timer.current);
        if (performance.now() < warmUntil)
            setShown("warm");
        else
            timer.current = setTimeout(() => setShown("slow"), delayMs);
    };
    const close = () => {
        clearTimeout(timer.current);
        if (shown)
            warmUntil = performance.now() + WARM_MS;
        setShown(null);
    };
    return (_jsxs("span", { className: classes("fx-tip", className), "data-side": side, onPointerEnter: (event) => event.pointerType === "mouse" && open(), onPointerLeave: close, onPointerDown: close, onFocus: (event) => event.target.matches(":focus-visible") && open(), onBlur: close, onKeyDown: (event) => event.key === "Escape" && close(), children: [cloneElement(children, { "aria-describedby": shown ? id : undefined }), shown ? (_jsx("span", { role: "tooltip", id: id, "data-speed": shown, children: content })) : null] }));
}
