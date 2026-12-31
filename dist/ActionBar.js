import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** Equal-width actions, icon above text. */
export function ActionBar({ label, actions, disabled = false, className }) {
    return (_jsx("div", { className: ["action-bar", className].filter(Boolean).join(" "), role: "group", "aria-label": label, children: actions.map((action) => (_jsxs("button", { type: "button", className: "action-bar-action", disabled: disabled || action.disabled === true, onClick: () => action.onClick(), children: [_jsx("span", { className: "action-bar-icon", "aria-hidden": "true", children: action.icon }), _jsx("span", { className: "action-bar-text", children: action.label })] }, action.id))) }));
}
