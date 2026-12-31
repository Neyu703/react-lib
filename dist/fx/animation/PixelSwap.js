import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { classes, reducedMotion } from "../motion.js";
/** A fixed scatter from 0 to 1, so each square gets its own moment and every render the same one. */
const scatter = (at) => Math.abs(Math.sin((at + 1) * 12.9898) * 43758.5453) % 1;
/** Two contents that change places behind a mosaic of squares. */
export function PixelSwap({ first, second, trigger = "hover", active = false, columns = 10, rows = 6, duration = 700, className, }) {
    const [own, setOwn] = useState(false);
    const wanted = trigger === "manual" ? active : own;
    const [shown, setShown] = useState(wanted);
    const [covered, setCovered] = useState(false);
    const half = duration / 2;
    useEffect(() => {
        if (wanted === shown) {
            setCovered(false);
            return undefined;
        }
        if (reducedMotion()) {
            setShown(wanted);
            return undefined;
        }
        setCovered(true);
        const timer = setTimeout(() => setShown(wanted), half);
        return () => clearTimeout(timer);
    }, [wanted, shown, half]);
    const toggle = (event) => {
        if (event.key !== "Enter" && event.key !== " ")
            return;
        event.preventDefault();
        setOwn(!own);
    };
    const handlers = trigger === "hover"
        ? {
            tabIndex: 0,
            onPointerEnter: () => setOwn(true),
            onPointerLeave: () => setOwn(false),
            onFocus: () => setOwn(true),
            onBlur: () => setOwn(false),
        }
        : trigger === "click"
            ? { tabIndex: 0, role: "button", "aria-pressed": own, onClick: () => setOwn(!own), onKeyDown: toggle }
            : {};
    return (_jsxs("div", { className: classes("fx-pixel-swap", covered && "fx-covered", className), ...handlers, children: [_jsx("div", { className: "fx-swap-face", inert: shown || undefined, "data-shown": !shown, children: first }), _jsx("div", { className: "fx-swap-face", inert: !shown || undefined, "data-shown": shown, children: second }), _jsx("span", { className: "fx-pixels", "aria-hidden": "true", style: {
                    gridTemplate: `repeat(${rows}, 1fr) / repeat(${columns}, 1fr)`,
                    "--fx-step": `${half / 2}ms`,
                }, children: Array.from({ length: columns * rows }, (_, at) => (_jsx("i", { style: { "--fx-delay": `${scatter(at) * (half / 2)}ms` } }, at))) })] }));
}
