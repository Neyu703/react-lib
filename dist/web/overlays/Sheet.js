import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef } from "react";
import { CloseIcon } from "../display/icons.js";
import { CLOSE } from "../../shared/defaults.js";
/**
 * A modal dialog with title and close button: at the bottom edge on narrow windows, centred on wider ones. Escape and a
 * click beside it close it too. For dialogs that float, move or remember their place use `Modal`.
 */
export function Sheet({ open, onClose, title, closeLabel = CLOSE, tall = false, children, className }) {
    const dialog = useRef(null);
    const titleId = useId();
    useEffect(() => {
        if (!open)
            return undefined;
        const shown = dialog.current;
        shown.showModal();
        // Closed before it leaves the page, so the browser gives the focus back to where it was.
        return () => shown.close();
    }, [open]);
    if (!open)
        return null;
    return (_jsx("dialog", { ref: dialog, className: ["sheet-dialog", tall ? "sheet-dialog-tall" : "", className].filter(Boolean).join(" "), "aria-labelledby": titleId, onCancel: (event) => {
            event.preventDefault();
            onClose();
        }, 
        // The dialog itself is only hit beside its body, on the backdrop.
        onPointerDown: (event) => {
            if (event.target === event.currentTarget)
                onClose();
        }, children: _jsxs("div", { className: "sheet-dialog-body", children: [_jsxs("header", { children: [_jsx("h2", { id: titleId, children: title }), _jsx("button", { type: "button", className: "sheet-dialog-close", "aria-label": closeLabel, title: closeLabel, onClick: () => onClose(), children: _jsx(CloseIcon, {}) })] }), _jsx("div", { className: "sheet-dialog-content", children: children })] }) }));
}
