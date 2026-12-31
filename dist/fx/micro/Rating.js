import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useState } from "react";
import { classes } from "../motion.js";
import { Star } from "./icons.js";
const CAPTIONS = ["Schlecht", "Mäßig", "Okay", "Gut", "Großartig"];
/** Stars that show what you are about to give before you give it. Radio buttons underneath. */
export function Rating({ label, value, onChange, captions = CAPTIONS, disabled, className }) {
    const name = useId();
    const [peek, setPeek] = useState(0);
    const shown = (!disabled && peek) || value;
    return (_jsxs("fieldset", { className: classes("fx-rating", className), disabled: disabled, "data-peeking": (!disabled && peek > 0) || undefined, onPointerLeave: () => setPeek(0), children: [_jsx("legend", { children: label }), _jsx("span", { className: "fx-rating-stars", children: captions.map((caption, at) => (_jsxs("label", { "data-on": at < shown || undefined, "data-top": at + 1 === shown || undefined, onPointerEnter: () => setPeek(at + 1), children: [_jsx("input", { type: "radio", name: name, "aria-label": caption, checked: value === at + 1, onChange: () => onChange(at + 1) }), _jsx(Star, {})] }, caption))) }), _jsx("span", { className: "fx-rating-caption", "aria-hidden": "true", children: captions[shown - 1] ?? "Noch offen" }, shown)] }));
}
