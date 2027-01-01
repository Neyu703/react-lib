import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from "../../web/buttons/Button.js";
import { CLOSE, isUrgent } from "../../shared/defaults.js";
/** One message with a tone. `error` and `warning` use `role="alert"`, the others `role="status"`. `action` adds a button, `onDismiss` a close button. */
export function Notice({ tone, children, action, onDismiss, dismissLabel = CLOSE, className, ref }) {
    const role = isUrgent(tone) ? "alert" : "status";
    return (_jsxs("div", { ref: ref, role: role, className: ["notice", `notice-${tone}`, className ?? ""].filter(Boolean).join(" "), children: [_jsx("span", { className: "notice-text", children: children }), action && (_jsx(Button, { size: "small", onClick: action.onClick, children: action.label })), onDismiss && (_jsx("button", { type: "button", className: "notice-dismiss", "aria-label": dismissLabel, onClick: onDismiss, children: "\u00D7" }))] }));
}
