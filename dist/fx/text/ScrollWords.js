import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { classes, reducedMotion } from "../motion.js";
/** Text that uncovers word by word with the scroll position, forwards and backwards. */
export function ScrollWords({ text, variant = "light", className }) {
    const ref = useRef(null);
    useEffect(() => {
        const element = ref.current;
        const update = () => {
            const box = element.getBoundingClientRect();
            const view = window.innerHeight;
            // 0 when the top enters at the lower edge, 1 once the block reaches the upper third
            const progress = reducedMotion() ? 1 : Math.min(1, Math.max(0, (view - box.top) / (view * 0.65)));
            element.style.setProperty("--fx-progress", progress.toFixed(3));
        };
        update();
        document.addEventListener("scroll", update, { capture: true, passive: true });
        window.addEventListener("resize", update);
        return () => {
            document.removeEventListener("scroll", update, { capture: true });
            window.removeEventListener("resize", update);
        };
    }, []);
    const words = text.split(/\s+/).filter(Boolean);
    return (_jsxs("p", { ref: ref, className: classes("fx-scroll-words", `fx-${variant}`, className), style: { "--fx-count": words.length }, children: [_jsx("span", { className: "fx-sr", children: text }), _jsx("span", { "aria-hidden": "true", children: words.map((word, at) => (_jsxs("span", { style: { "--fx-at": at }, children: [word, " "] }, at))) })] }));
}
