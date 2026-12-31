import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from "../motion.js";
const LABELS = { idle: "Bereit", listening: "Hört zu", thinking: "Denkt nach", speaking: "Spricht" };
/** A soft orb that shows what an assistant is doing: it breathes, listens, swirls or pulses. */
export function SignalOrb({ state, level = 0, label = LABELS[state], size = 96, className }) {
    return (_jsxs("span", { className: classes("fx-orb", className), "data-state": state, role: "status", style: { "--fx-level": Math.min(1, Math.max(0, level)), inlineSize: size, blockSize: size }, children: [_jsx("span", { className: "fx-sr", children: label }), _jsx("i", { "aria-hidden": "true" }), _jsx("i", { "aria-hidden": "true" }), _jsx("i", { "aria-hidden": "true" })] }));
}
