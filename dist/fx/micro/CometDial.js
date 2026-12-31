import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** A progress ring led by a glowing comet head. */
export function CometDial({ label, value, size = 120, children, className }) {
    const known = value !== undefined;
    const share = known ? Math.min(1, Math.max(0, value)) : 0.3;
    const percent = Math.round(share * 100);
    return (_jsxs("span", { className: classes("fx-dial", className), role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": known ? percent : undefined, "data-turning": !known || undefined, style: { "--fx-share": share, inlineSize: size, blockSize: size }, children: [_jsx("span", { className: "fx-dial-track", "aria-hidden": "true" }), _jsx("span", { className: "fx-dial-tail", "aria-hidden": "true" }), _jsx("span", { className: "fx-dial-head", "aria-hidden": "true", children: _jsx("i", {}) }), _jsx("span", { className: "fx-dial-text", children: children ?? (known ? `${percent} %` : null) })] }));
}
