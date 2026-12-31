import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { animate, classes, reducedMotion, useInView } from "../motion.js";
const whole = (value) => String(Math.round(value));
/** A number that counts to its value; a later change counts on from what is shown. */
export function CountUp({ value, duration = 900, format = whole, className }) {
    const ref = useRef(null);
    const seen = useInView(ref);
    const [shown, setShown] = useState(0);
    const current = useRef(0);
    useEffect(() => {
        if (!seen)
            return undefined;
        const from = current.current;
        const still = reducedMotion();
        return animate((elapsed) => {
            const progress = still || duration <= 0 ? 1 : Math.min(1, elapsed / duration);
            current.current = from + (value - from) * (1 - (1 - progress) ** 3);
            setShown(current.current);
            return progress < 1;
        });
    }, [seen, value, duration]);
    return (_jsxs("span", { ref: ref, className: classes("fx-count", className), children: [_jsx("span", { className: "fx-sr", children: format(value) }), _jsx("span", { "aria-hidden": "true", children: format(shown) })] }));
}
