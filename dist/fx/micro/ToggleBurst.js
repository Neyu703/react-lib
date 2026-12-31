import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { classes } from "../motion.js";
import { Bell, Heart, Star } from "./icons.js";
const ICONS = { heart: Heart, bell: Bell, star: Star };
const SPARKS = 7;
/** A toggle that celebrates being switched on: the heart beats, the bell rings, the star turns, dots fly off. */
export function ToggleBurst({ pressed, onChange, label, kind = "heart", count, disabled, className }) {
    /** Counts the presses that switched on, so each one restarts the animation and loading stays quiet. */
    const [burst, setBurst] = useState(0);
    const Icon = ICONS[kind];
    return (_jsxs("button", { type: "button", className: classes("fx-toggle fx-plain", className), "data-kind": kind, "aria-pressed": pressed, "aria-label": count === undefined ? label : `${label}, ${count}`, title: label, disabled: disabled, onClick: () => {
            if (!pressed)
                setBurst(burst + 1);
            onChange(!pressed);
        }, children: [_jsxs("span", { className: "fx-toggle-icon", "data-burst": (pressed && burst > 0) || undefined, children: [_jsx(Icon, {}), pressed && burst > 0 ? (_jsx("span", { className: "fx-toggle-sparks", "aria-hidden": "true", children: Array.from({ length: SPARKS }, (_, at) => (_jsx("i", { style: { "--fx-turn": `${(360 / SPARKS) * at}deg` } }, at))) })) : null] }, burst), count === undefined ? null : (_jsx("span", { className: "fx-toggle-count", "aria-hidden": "true", children: count }, count))] }));
}
