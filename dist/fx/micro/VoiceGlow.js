import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** A light at the lower edge of an input field that rises with the voice. */
export function VoiceGlow({ level = 0, active = false, children, className }) {
    return (_jsxs("div", { className: classes("fx-voiceglow", className), "data-active": active || undefined, style: { "--fx-level": Math.min(1, Math.max(0, level)) }, children: [children, _jsx("span", { className: "fx-voiceglow-light", "aria-hidden": "true", children: _jsx("i", {}) })] }));
}
