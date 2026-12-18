import { jsx as _jsx } from "react/jsx-runtime";
/** A bar for a known share of work (`value`) or, without `value`, one that slides while work is unknown. */
export function ProgressBar({ value, label }) {
    if (value === undefined) {
        return (_jsx("div", { role: "progressbar", "aria-label": label, className: "progress-bar progress-bar-indeterminate", children: _jsx("span", {}) }));
    }
    const percent = Math.min(100, Math.max(0, value));
    return (_jsx("div", { role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": percent, className: "progress-bar", children: _jsx("span", { style: { width: `${percent}%` } }) }));
}
