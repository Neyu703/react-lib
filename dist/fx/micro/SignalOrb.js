import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from "../motion.js";
import { OrbDots } from "./OrbDots.js";
const LABELS = { idle: "Bereit", listening: "Hört zu", thinking: "Denkt nach", searching: "Sucht", speaking: "Spricht" };
/** An orb that shows what an assistant is doing: it breathes, listens, works, searches or speaks. */
export function SignalOrb({ state, variant = "blob", level = 0, label = LABELS[state], size = 96, className }) {
    const loudness = Math.min(1, Math.max(0, level));
    return (_jsxs("span", { className: classes("fx-orb", className), "data-state": state, "data-variant": variant, role: "status", style: { "--fx-level": loudness, inlineSize: size, blockSize: size }, children: [_jsx("span", { className: "fx-sr", children: label }), variant === "dots" ? (_jsx(OrbDots, { state: state, level: loudness })) : (_jsxs(_Fragment, { children: [_jsx("i", { "aria-hidden": "true" }), _jsx("i", { "aria-hidden": "true" }), _jsx("i", { "aria-hidden": "true" })] }))] }));
}
