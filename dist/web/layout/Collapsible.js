import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { FOLD } from "../../shared/defaults.js";
/**
 * A card that folds shut: the content closes over its row height, only the title and the arrow button stay.
 * Controlled: the owner keeps (and, if wanted, stores) the collapsed state.
 */
export function Collapsible({ collapsed, onToggle, title, id, className, toggleLabel = FOLD, onMouseOver, onMouseOut, children, }) {
    return (_jsxs("div", { id: id, className: ["collapsible-card", className ?? "", collapsed ? "collapsed" : ""]
            .filter(Boolean)
            .join(" "), onMouseOver: onMouseOver, onMouseOut: onMouseOut, children: [_jsx("div", { className: "collapsible-body", children: _jsx("div", { className: "collapsible-inner", children: children }) }), _jsx("span", { className: "collapsible-title", children: title }), _jsx("button", { type: "button", className: "collapsible-toggle", title: toggleLabel, "aria-label": toggleLabel, "aria-expanded": !collapsed, onClick: onToggle })] }));
}
