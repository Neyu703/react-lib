import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ownItems } from "./ContextMenu.js";
import { inSafeTriangle } from "./safeTriangle.js";
/** A resting pointer counts as "arrived somewhere else" after this long. */
export const SUBMENU_REST_MS = 50;
/** An entry of a `ContextMenu` that opens a second menu beside it, by hover, click, touch or ArrowRight.
 *  It stays open while the pointer heads for it, even across other entries. */
export function ContextSubmenu({ label, disabled, children }) {
    const [open, setOpen] = useState(false);
    const wrap = useRef(null);
    const trigger = useRef(null);
    const panel = useRef(null);
    const focusFirst = useRef(false);
    const id = useId();
    const openMenu = (withFocus) => {
        if (disabled)
            return;
        focusFirst.current = withFocus;
        if (open && withFocus)
            ownItems(panel.current)[0]?.focus();
        setOpen(true);
    };
    // to the right of the entry, flipped to the left when the window ends there
    useLayoutEffect(() => {
        if (!open)
            return;
        const menu = panel.current;
        menu.removeAttribute("data-flip");
        if (menu.getBoundingClientRect().right > window.innerWidth)
            menu.setAttribute("data-flip", "");
        if (focusFirst.current)
            ownItems(menu)[0]?.focus();
        focusFirst.current = false;
    }, [open]);
    // While open: ignore the other entries as long as the pointer moves towards the submenu
    useEffect(() => {
        if (!open)
            return undefined;
        const parent = wrap.current.parentElement;
        let apex = null;
        let rest;
        const track = (event) => {
            clearTimeout(rest);
            const point = { x: event.clientX, y: event.clientY };
            const target = event.target;
            if (wrap.current.contains(target)) {
                apex = point;
                return;
            }
            if (!parent.contains(target))
                return;
            const box = panel.current.getBoundingClientRect();
            const near = panel.current.hasAttribute("data-flip") ? box.right : box.left;
            const heading = apex !== null && inSafeTriangle(point, apex, { x: near, y: box.top }, { x: near, y: box.bottom });
            if (!heading) {
                setOpen(false);
                return;
            }
            apex = point;
            event.stopPropagation(); // a sibling submenu must not open on the way
            rest = setTimeout(() => {
                setOpen(false);
                // the entry under the resting pointer reacts now
                setTimeout(() => target.dispatchEvent(new MouseEvent("pointerover", { bubbles: true })));
            }, SUBMENU_REST_MS);
        };
        document.addEventListener("pointerover", track, true);
        document.addEventListener("pointermove", track, true);
        return () => {
            clearTimeout(rest);
            document.removeEventListener("pointerover", track, true);
            document.removeEventListener("pointermove", track, true);
        };
    }, [open]);
    const onKeyDown = (event) => {
        const inside = panel.current?.contains(event.target) ?? false;
        if (!inside && ["ArrowRight", "Enter", " "].includes(event.key)) {
            event.preventDefault();
            openMenu(true);
            return;
        }
        if (!inside)
            return;
        if (event.key === "ArrowLeft" || event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            setOpen(false);
            trigger.current.focus();
            return;
        }
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key))
            return;
        event.preventDefault();
        event.stopPropagation();
        const items = ownItems(panel.current);
        const at = items.indexOf(document.activeElement);
        const target = event.key === "Home" ? 0
            : event.key === "End" ? items.length - 1
                : event.key === "ArrowDown" ? (at + 1) % items.length
                    : at <= 0 ? items.length - 1 : at - 1;
        items[target]?.focus();
    };
    return (_jsxs("div", { ref: wrap, className: "context-submenu", role: "none", onKeyDown: onKeyDown, children: [_jsx("button", { ref: trigger, type: "button", role: "menuitem", "aria-haspopup": "menu", "aria-expanded": open, "aria-controls": open ? id : undefined, disabled: disabled, className: "context-submenu-trigger", 
                // the click must not reach the menu's "click closes" handling
                onClick: (event) => {
                    event.stopPropagation();
                    openMenu(false);
                }, onPointerOver: (event) => {
                    if (event.pointerType !== "touch")
                        openMenu(false);
                }, children: _jsx("span", { children: label }) }), open ? (_jsx("div", { ref: panel, id: id, role: "menu", className: "context-menu context-submenu-menu", children: children })) : null] }));
}
