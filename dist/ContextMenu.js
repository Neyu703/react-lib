import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useFocusScope } from "./useFocusScope.js";
const ENABLED_ITEMS = '[role="menuitem"]:not(:disabled):not([hidden])';
/** The right-click menu: buttons with `role="menuitem"` as children. Closes on a click outside, Escape, Tab and when the window loses focus.
 *  By keyboard: the menu takes the focus when it opens; arrow keys, Home and End move between the enabled items, Enter and Space press one,
 *  and the focus returns to where it was when the menu closes. */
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
    useFocusScope(ref);
    const moveFocus = (event) => {
        if (event.key === "Tab") {
            onClose();
            return;
        }
        const items = [...event.currentTarget.querySelectorAll(ENABLED_ITEMS)];
        if (!items.length || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key))
            return;
        event.preventDefault();
        const at = items.indexOf(document.activeElement);
        const target = event.key === "Home" ? 0
            : event.key === "End" ? items.length - 1
                : event.key === "ArrowDown" ? (at + 1) % items.length
                    : at <= 0 ? items.length - 1 : at - 1;
        items[target]?.focus();
    };
    useLayoutEffect(() => {
        const element = ref.current;
        element.style.left = `${Math.max(0, Math.min(x, window.innerWidth - element.offsetWidth))}px`;
        element.style.top = `${Math.max(0, Math.min(y, window.innerHeight - element.offsetHeight))}px`;
    }, [x, y]);
    return (_jsxs("div", { ref: ref, id: id, className: ["context-menu", className ?? ""].filter(Boolean).join(" "), role: "menu", tabIndex: -1, onKeyDown: moveFocus, children: [title ? (_jsx("div", { id: titleId, className: "context-menu-title", children: title })) : null, children] }));
}
/** A thin line between groups of menu items. */
export function ContextMenuSeparator() {
    return _jsx("hr", { className: "context-menu-sep" });
}
