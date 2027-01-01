import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from "../buttons/Button.js";
import { UNDO } from "../../shared/defaults.js";
/** Says what was just removed and brings it back, in place of a question beforehand. It has no timer: the app takes it away. */
export function UndoBar({ children, onUndo, undoLabel = UNDO, className }) {
    return (_jsxs("div", { className: ["undo-bar", className].filter(Boolean).join(" "), role: "status", children: [_jsx("span", { children: children }), _jsx(Button, { variant: "plain", onClick: () => onUndo(), children: undoLabel })] }));
}
