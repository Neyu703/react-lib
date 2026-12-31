import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useLayoutEffect, useRef, useState } from "react";
import { classes } from "../motion.js";
/** Navigation whose marker travels from the old entry to the new one. */
export function GlidingNav({ label, entries, active, onSelect, variant = "pill", className }) {
    const ref = useRef(null);
    const [box, setBox] = useState({ x: 0, y: 0, width: 0, height: 0 });
    // Counts the switches, so the bubbles start again each time
    const [pops, setPops] = useState(0);
    const ids = entries.map((entry) => entry.id).join();
    useLayoutEffect(() => {
        const element = ref.current;
        const measure = () => {
            const current = element.querySelector("[aria-current]");
            setBox(current
                ? { x: current.offsetLeft, y: current.offsetTop, width: current.offsetWidth, height: current.offsetHeight }
                : { x: 0, y: 0, width: 0, height: 0 });
        };
        measure();
        if (typeof ResizeObserver !== "function")
            return undefined;
        const observer = new ResizeObserver(measure);
        observer.observe(element);
        return () => observer.disconnect();
    }, [active, ids]);
    return (_jsxs("nav", { ref: ref, className: classes("fx-nav", `fx-nav-${variant}`, className), "aria-label": label, children: [_jsx("span", { className: "fx-nav-marker", "aria-hidden": "true", style: { translate: `${box.x}px ${box.y}px`, width: box.width, height: box.height }, children: variant === "goo" && pops > 0 ? (_jsx("span", { className: "fx-nav-bubbles", children: Array.from({ length: 6 }, (_, at) => (_jsx("i", {}, at))) }, pops)) : null }), entries.map((entry) => (_jsx("button", { type: "button", className: "fx-plain", "aria-current": entry.id === active ? "page" : undefined, onClick: () => {
                    if (entry.id === active)
                        return;
                    setPops(pops + 1);
                    onSelect(entry.id);
                }, children: entry.label }, entry.id)))] }));
}
