import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { CloseIcon } from "./icons.js";
/** Something picked, such as an active filter; pressing it takes it away. */
export function Chip({ children, removeLabel, onRemove, className }) {
    return (_jsxs("button", { type: "button", className: ["pick-chip", className].filter(Boolean).join(" "), "aria-label": removeLabel, title: removeLabel, onClick: () => onRemove(), children: [_jsx("span", { children: children }), _jsx(CloseIcon, {})] }));
}
