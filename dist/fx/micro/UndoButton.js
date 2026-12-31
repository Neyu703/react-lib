import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { classes } from "../motion.js";
/** Acts after a short delay. Meanwhile a fuse burns around the button and a second press takes it back. */
export function UndoButton({ onCommit, children, undoLabel = "Rückgängig", delayMs = 4000, disabled, className }) {
    const [left, setLeft] = useState(null);
    const commit = useRef(onCommit);
    commit.current = onCommit;
    const armed = left !== null;
    useEffect(() => {
        if (!armed)
            return undefined;
        const end = performance.now() + delayMs;
        const tick = setInterval(() => {
            const rest = end - performance.now();
            if (rest > 0)
                return setLeft(Math.ceil(rest / 1000));
            clearInterval(tick);
            setLeft(null);
            commit.current();
        }, 100);
        return () => clearInterval(tick);
    }, [armed, delayMs]);
    return (_jsxs("button", { type: "button", className: classes("fx-fuse fx-plain", className), "data-armed": armed || undefined, disabled: disabled, style: { "--fx-time": `${delayMs}ms` }, onClick: () => setLeft(armed ? null : Math.ceil(delayMs / 1000)), children: [_jsx("span", { className: "fx-fuse-face", "data-face": "idle", "aria-hidden": armed, children: children }), _jsxs("span", { className: "fx-fuse-face", "data-face": "armed", "aria-hidden": !armed, children: [undoLabel, " ", _jsx("b", { "aria-hidden": "true", children: left })] }), armed ? (_jsx("svg", { className: "fx-fuse-line", "aria-hidden": "true", children: _jsx("rect", { width: "100%", height: "100%", rx: "12", pathLength: 1 }) })) : null] }));
}
