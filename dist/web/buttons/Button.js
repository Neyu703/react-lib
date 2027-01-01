import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { clampPercent } from "../../shared/defaults.js";
/** A loading button must neither call its handler nor submit a form. */
const swallow = (event) => event.preventDefault();
/** A text button. `primary` for the main action, `danger` (solid) or `danger-outline` for destructive ones, `plain` for text without a surface; `aria-pressed` makes it a toggle; `type` defaults to "button". */
export function Button({ variant = "secondary", size = "normal", badge, loading, done, doneLabel = "Fertig", progress, onCancel, cancelLabel = "Abbrechen", className, type = "button", style, children, ...rest }) {
    const running = progress !== undefined;
    const percent = running ? Math.round(clampPercent(progress * 100)) : 0;
    const cancellable = running && onCancel !== undefined;
    const button = (_jsx("button", { type: type, className: [
            "button",
            `button-${variant}`,
            size === "normal" ? "" : `button-${size}`,
            badge ? `button-${badge}` : "",
            loading ? "button-loading" : "",
            done ? "button-done" : "",
            running ? "button-progress" : "",
            cancellable ? "button-cancellable" : "",
            className ?? "",
        ]
            .filter(Boolean)
            .join(" "), style: running ? { ...style, "--button-progress": `${percent}%` } : style, ...rest, ...(loading || (running && !cancellable) ? { "aria-busy": true, "aria-disabled": true, onClick: swallow } : {}), ...(cancellable
            ? {
                "aria-busy": true,
                // no submit: the second click only stops the job
                onClick: (event) => {
                    event.preventDefault();
                    onCancel();
                },
            }
            : {}), children: onCancel === undefined ? (children) : (_jsxs("span", { className: "button-swap", children: [_jsx("span", { children: children }), _jsx("span", { children: cancelLabel })] })) }));
    if (done === undefined && !running)
        return button;
    // Beside the button, so neither text becomes part of its name. Both are out of the layout (.visually-hidden).
    return (_jsxs(_Fragment, { children: [button, running ? _jsx("progress", { className: "visually-hidden", max: 100, value: percent, "aria-label": doneLabel }) : null, _jsx("span", { className: "visually-hidden", role: "status", children: done ? doneLabel : "" })] }));
}
