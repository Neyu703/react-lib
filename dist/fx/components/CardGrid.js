import { jsx as _jsx } from "react/jsx-runtime";
import { classes } from "../motion.js";
import { trackPointer } from "./SpotlightCard.js";
/**
 * A bento grid whose SpotlightCards share one light: it reaches across the gaps onto the neighbours.
 * A child with class `fx-wide` or `fx-tall` spans two tracks.
 */
export function CardGrid({ monochrome, columnWidth = 180, className, style, children, onPointerMove, ...rest }) {
    const move = (event) => {
        onPointerMove?.(event);
        const grid = event.currentTarget;
        trackPointer(grid, event.clientX, event.clientY);
        for (const card of grid.querySelectorAll(".fx-spotlight"))
            trackPointer(card, event.clientX, event.clientY);
    };
    return (_jsx("div", { ...rest, className: classes("fx-card-grid", monochrome && "fx-monochrome", className), style: { gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${columnWidth}px), 1fr))`, ...style }, onPointerMove: move, children: children }));
}
