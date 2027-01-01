import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { STAT_ARROWS } from "../../shared/defaults.js";
/** One key figure with its label and, if wanted, how it changed. */
export function StatTile({ label, value, unit, change, children, className }) {
    return (_jsxs("div", { className: ["stat-tile", className ?? ""].filter(Boolean).join(" "), children: [_jsx("span", { className: "stat-tile-label", children: label }), _jsxs("span", { className: "stat-tile-value", children: [value, unit ? _jsxs("span", { className: "stat-tile-unit", children: [" ", unit] }) : null] }), change ? (_jsxs("span", { className: "stat-tile-change", "data-good": change.good, children: [_jsx("span", { "aria-hidden": "true", children: STAT_ARROWS[change.direction] }), " ", change.text] })) : null, children] }));
}
/** Tiles side by side, as many per row as fit. */
export function StatGrid({ children, className }) {
    return _jsx("div", { className: ["stat-grid", className ?? ""].filter(Boolean).join(" "), children: children });
}
