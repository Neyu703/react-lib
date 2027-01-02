import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { PlusIcon } from "../display/icons.js";
import { useDismiss } from "../hooks/useDismiss.js";
import { focusByKey, ownItems } from "./ContextMenu.js";
/**
 * A button that stretches into its menu and shrinks back. By keyboard: Enter, Space and the arrow keys open it, arrows,
 * Home and End move, Escape and Tab close it. It never moves what is around it; an ancestor that clips also clips the menu.
 */
export function MorphMenu({ label, items, onSelect, icon, disabled = false, id, className }) {
    const [opened, setOpened] = useState(null);
    const root = useRef(null);
    const trigger = useRef(null);
    const menu = useRef(null);
    const menuId = useId();
    const triggerId = useId();
    const open = opened !== null && !disabled;
    const close = useCallback(() => setOpened(null), []);
    const focusTrigger = useCallback(() => trigger.current.focus(), []);
    useDismiss(open, close, root, root, focusTrigger);
    const show = (first) => {
        const box = trigger.current.getBoundingClientRect();
        const { offsetWidth: width, offsetHeight: height } = menu.current;
        setOpened({
            width,
            height,
            up: box.bottom + height > window.innerHeight && box.top > height,
            end: box.left + width > window.innerWidth && box.right > width,
            first,
        });
    };
    useEffect(() => {
        if (!opened)
            return;
        // From no item, ArrowDown leads to the first and ArrowUp to the last
        focusByKey(ownItems(menu.current), opened.first);
    }, [opened]);
    const onMenuKey = (event) => {
        if (event.key === "Tab") {
            // back to the button first, so that Tab goes on from there
            focusTrigger();
            close();
            return;
        }
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key))
            return;
        event.preventDefault();
        focusByKey(ownItems(event.currentTarget), event.key);
    };
    return (_jsxs("div", { ref: root, id: id, className: ["morph-menu", className ?? ""].filter(Boolean).join(" "), "data-open": open || undefined, "data-up": opened?.up || undefined, "data-end": opened?.end || undefined, children: [_jsxs("span", { className: "morph-menu-size", "aria-hidden": "true", children: [_jsx("span", { className: "morph-menu-icon", children: icon ?? _jsx(PlusIcon, {}) }), label] }), _jsxs("div", { className: "morph-menu-surface", style: open ? { width: `max(100%, ${opened.width + 2}px)`, height: `calc(100% + ${opened.height}px)` } : undefined, children: [_jsxs("button", { ref: trigger, id: triggerId, type: "button", className: "morph-menu-trigger", "aria-haspopup": "menu", "aria-expanded": open, "aria-controls": menuId, disabled: disabled, onClick: () => (open ? close() : show("ArrowDown")), onKeyDown: (event) => {
                            if (event.key !== "ArrowDown" && event.key !== "ArrowUp")
                                return;
                            event.preventDefault();
                            show(event.key);
                        }, children: [_jsx("span", { className: "morph-menu-icon", "data-turns": icon === undefined || undefined, children: icon ?? _jsx(PlusIcon, {}) }), label] }), _jsx("div", { ref: menu, id: menuId, className: "morph-menu-list", role: "menu", "aria-labelledby": triggerId, onKeyDown: onMenuKey, children: items.map((item) => (_jsxs("button", { type: "button", className: "morph-menu-item", role: "menuitem", tabIndex: -1, disabled: item.disabled, "data-danger": item.danger || undefined, onClick: () => {
                                // before onSelect: a dialog it opens gives the focus back to the button
                                focusTrigger();
                                close();
                                onSelect(item.id);
                            }, children: [item.icon !== undefined ? _jsx("span", { className: "morph-menu-icon", children: item.icon }) : null, item.label] }, item.id))) })] })] }));
}
