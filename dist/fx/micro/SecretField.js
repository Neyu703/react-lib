import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useState } from "react";
import { CopyButton } from "../../web/buttons/CopyButton.js";
import { classes } from "../motion.js";
import { Eye, EyeOff } from "./icons.js";
/** A password or key field: the eye reveals it with a light sweep, and it hides itself again. */
export function SecretField({ label, value, onChange, hideAfterMs = 10000, copyable, revealLabel = "Anzeigen", disabled, className, }) {
    const id = useId();
    const [shown, setShown] = useState(false);
    /** Counts the switches, so the sweep restarts each time and does not play on load. */
    const [turn, setTurn] = useState(0);
    const visible = shown && !disabled;
    useEffect(() => {
        if (!shown || !hideAfterMs)
            return undefined;
        const timer = setTimeout(() => {
            setShown(false);
            setTurn((at) => at + 1);
        }, hideAfterMs);
        return () => clearTimeout(timer);
    }, [shown, hideAfterMs, value]);
    return (_jsxs("div", { className: classes("fx-secret", className), "data-disabled": disabled || undefined, children: [_jsx("label", { htmlFor: id, children: label }), _jsxs("div", { className: "fx-secret-row", children: [_jsxs("div", { className: "fx-secret-box", children: [_jsx("input", { id: id, type: visible ? "text" : "password", value: value, readOnly: !onChange, disabled: disabled, autoComplete: "off", spellCheck: false, onChange: (event) => onChange?.(event.target.value) }), turn > 0 ? _jsx("span", { className: "fx-secret-sweep", "aria-hidden": "true" }, turn) : null, _jsx("button", { type: "button", className: "fx-secret-eye fx-plain", "aria-label": revealLabel, "aria-pressed": visible, title: revealLabel, disabled: disabled, onClick: () => {
                                    setShown(!shown);
                                    setTurn(turn + 1);
                                }, children: visible ? _jsx(EyeOff, {}) : _jsx(Eye, {}) })] }), copyable ? _jsx(CopyButton, { text: value }) : null] })] }));
}
