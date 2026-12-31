import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** The bar for actions on several rows. It appears once something is picked and announces the count. */
export function BulkBar({ count, onClear, children, countText = (picked) => `${picked} ausgewählt`, clearLabel = "Auswahl aufheben", className, }) {
    return (_jsxs("div", { className: ["bulk-bar", className ?? ""].filter(Boolean).join(" "), "data-empty": count === 0 || undefined, children: [_jsx("span", { className: "bulk-bar-count", role: "status", children: count > 0 ? countText(count) : "" }), count > 0 ? (_jsxs(_Fragment, { children: [children, _jsx("button", { type: "button", className: "bulk-bar-clear", onClick: onClear, children: clearLabel })] })) : null] }));
}
