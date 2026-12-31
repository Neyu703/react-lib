import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from "../motion.js";
const LABELS = { idle: "Wartet", busy: "Läuft", success: "Erfolgreich", warning: "Warnung", error: "Fehlgeschlagen" };
const MARKS = {
    idle: "M8 12h8",
    busy: "",
    success: "M7.5 12.5l3 3 6-7",
    warning: "M12 7.5v5.500M12 16.5v.01",
    error: "M8.5 8.500l7 7M15.500 8.500l-7 7",
};
/** One round mark for a state: the ring spins while busy, then closes and draws its tick or cross. */
export function StatusMark({ status, label = LABELS[status], size = 28, className }) {
    return (_jsxs("span", { className: classes("fx-status", className), "data-status": status, role: "status", title: label, children: [_jsx("span", { className: "fx-sr", children: label }), _jsxs("svg", { viewBox: "0 0 24 24", width: size, height: size, "aria-hidden": "true", children: [_jsx("circle", { cx: "12", cy: "12", r: "10", pathLength: 100 }), status === "busy" ? null : _jsx("path", { d: MARKS[status], pathLength: 1 }, status)] })] }));
}
