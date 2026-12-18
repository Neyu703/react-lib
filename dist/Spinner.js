import { jsx as _jsx } from "react/jsx-runtime";
/** A rotating ring that says it is busy. Motion follows `--motion`, so the app's motion settings apply. */
export function Spinner({ label = "Lädt …", small = false }) {
    return (_jsx("span", { role: "status", "aria-label": label, className: small ? "spinner spinner-small" : "spinner" }));
}
