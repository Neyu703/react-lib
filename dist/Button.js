import { jsx as _jsx } from "react/jsx-runtime";
/** A text button. `primary` for the main action, `danger` (solid) or `danger-outline` for destructive ones; `aria-pressed` makes it a toggle; `type` defaults to "button". */
export function Button({ variant = "secondary", size = "normal", badge, className, type = "button", ...rest }) {
    return (_jsx("button", { type: type, className: [
            "button",
            `button-${variant}`,
            size === "normal" ? "" : `button-${size}`,
            badge ? `button-${badge}` : "",
            className ?? "",
        ]
            .filter(Boolean)
            .join(" "), ...rest }));
}
