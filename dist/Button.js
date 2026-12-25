import { jsx as _jsx } from "react/jsx-runtime";
/** A loading button must neither call its handler nor submit a form. */
const swallow = (event) => event.preventDefault();
/** A text button. `primary` for the main action, `danger` (solid) or `danger-outline` for destructive ones; `aria-pressed` makes it a toggle; `type` defaults to "button". */
export function Button({ variant = "secondary", size = "normal", badge, loading, className, type = "button", ...rest }) {
    return (_jsx("button", { type: type, className: [
            "button",
            `button-${variant}`,
            size === "normal" ? "" : `button-${size}`,
            badge ? `button-${badge}` : "",
            loading ? "button-loading" : "",
            className ?? "",
        ]
            .filter(Boolean)
            .join(" "), ...rest, ...(loading ? { "aria-busy": true, "aria-disabled": true, onClick: swallow } : {}) }));
}
