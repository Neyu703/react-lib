import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { classes } from "../motion.js";
/** A pile that spreads out when pointed at, focused or pressed, so every item can be picked. */
export function FanStack({ label, items, variant = "cards", max = 5, className }) {
    const [open, setOpen] = useState(false);
    const shown = variant === "pins" ? items.slice(0, max) : items;
    const rest = items.length - shown.length;
    return (_jsxs("div", { className: classes("fx-fanstack", className), "data-variant": variant, "data-open": open || undefined, style: { "--fx-count": shown.length }, onPointerEnter: (event) => event.pointerType === "mouse" && setOpen(true), onPointerLeave: (event) => event.pointerType === "mouse" && setOpen(false), onBlur: (event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false), onKeyDown: (event) => event.key === "Escape" && setOpen(false), children: [_jsx("ul", { children: shown.map((item, at) => {
                    const Tag = item.href ? "a" : "span";
                    return (_jsx("li", { style: { "--fx-at": at }, children: _jsx(Tag, { className: "fx-fanstack-item", href: item.href, title: item.label, "aria-label": item.label, ...(item.href ? {} : { tabIndex: 0, role: "img" }), onFocus: () => setOpen(true), children: item.content }) }, item.label));
                }) }), _jsx("button", { type: "button", className: "fx-fanstack-toggle fx-plain", "aria-expanded": open, onClick: () => setOpen(!open), children: rest > 0 ? `+${rest} · ${label}` : label })] }));
}
