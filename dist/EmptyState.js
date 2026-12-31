import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** Fills a list, table or page that has nothing to show yet, and offers the next step. */
export function EmptyState({ title, children, icon, action, level = 3, className }) {
    const Title = `h${level}`;
    return (_jsxs("div", { className: ["empty-state", className ?? ""].filter(Boolean).join(" "), children: [icon ? (_jsx("span", { className: "empty-state-icon", "aria-hidden": "true", children: icon })) : null, _jsx(Title, { className: "empty-state-title", children: title }), children ? _jsx("div", { className: "empty-state-text", children: children }) : null, action ? _jsx("div", { className: "empty-state-action", children: action }) : null] }));
}
