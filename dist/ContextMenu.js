import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef } from "react";
/** The right-click menu: buttons with `role="menuitem"` as children. Closes on a click outside, Escape and when the window loses focus. */
export function ContextMenu({ x, y, onClose, title, id, titleId, className, children }) {
    const ref = useRef(null);
    useEffect(() => {
        const hide = (event) => {
            if (event.type === "click" && ref.current?.contains(event.target))
                return;
            onClose();
        };
        const key = (event) => {
            if (event.key === "Escape")
                onClose();
        };
        document.addEventListener("click", hide);
        document.addEventListener("keydown", key);
        window.addEventListener("blur", hide);
        return () => {
            document.removeEventListener("click", hide);
            document.removeEventListener("keydown", key);
            window.removeEventListener("blur", hide);
        };
    }, [onClose]);
    useLayoutEffect(() => {
        const element = ref.current;
        element.style.left = `${Math.max(0, Math.min(x, window.innerWidth - element.offsetWidth))}px`;
        element.style.top = `${Math.max(0, Math.min(y, window.innerHeight - element.offsetHeight))}px`;
    }, [x, y]);
    return (_jsxs("div", { ref: ref, id: id, className: ["context-menu", className ?? ""].filter(Boolean).join(" "), role: "menu", children: [title ? (_jsx("div", { id: titleId, className: "context-menu-title", children: title })) : null, children] }));
}
/** A thin line between groups of menu items. */
export function ContextMenuSeparator() {
    return _jsx("hr", { className: "context-menu-sep" });
}
