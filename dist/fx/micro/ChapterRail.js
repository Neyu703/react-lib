import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { classes } from "../motion.js";
/** A slim rail of ticks for the chapters of a long page. Ticks near the pointer grow and show their name. */
export function ChapterRail({ chapters, current, onSelect, label = "Kapitel", className }) {
    const [near, setNear] = useState(null);
    return (_jsx("nav", { className: classes("fx-rail", className), "aria-label": label, onPointerLeave: () => setNear(null), children: chapters.map((chapter, at) => (_jsxs("button", { type: "button", className: "fx-plain", "aria-current": chapter.id === current ? "location" : undefined, "data-near": at === near || undefined, style: { "--fx-near": near === null ? 0 : Math.max(0, 1 - Math.abs(at - near) / 3) }, onPointerEnter: () => setNear(at), onFocus: () => setNear(at), onBlur: () => setNear(null), onClick: () => onSelect(chapter.id), children: [_jsx("i", { "aria-hidden": "true" }), _jsx("span", { children: chapter.label })] }, chapter.id))) }));
}
