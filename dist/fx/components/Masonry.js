import { jsx as _jsx } from "react/jsx-runtime";
import { useRef } from "react";
import { useFlip } from "../../web/hooks/useFlip.js";
import { classes, useInView } from "../motion.js";
/** Pictures of any height packed into columns. They rise in one after the other and glide when the list changes. */
export function Masonry({ items, columnWidth = 140, className, style, ...rest }) {
    const ref = useRef(null);
    const seen = useInView(ref);
    useFlip(ref, items.map((item) => item.id).join());
    return (_jsx("ul", { ...rest, ref: ref, className: classes("fx-masonry", seen && "fx-in", className), style: { columnWidth, ...style }, children: items.map((item, at) => (_jsx("li", { "data-tile": item.id, "aria-label": item.label, style: { "--fx-delay": `${Math.min(at, 12) * 50}ms` }, children: item.content }, item.id))) }));
}
