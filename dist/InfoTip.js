import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
const MARGIN = 8;
/** Small "i" tooltip next to headings: shown on hover, keyboard focus and tap. A second tap, a tap elsewhere or Escape hides it;
 *  after Escape it stays hidden until the pointer or focus leaves. */
export function InfoTip({ children }) {
    const id = useId();
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [dismissed, setDismissed] = useState(false);
    const root = useRef(null);
    const tip = useRef(null);
    const shown = (hovered || focused) && !dismissed;
    // Escape also works while the tip is only hovered, and must not reach a surrounding dialog
    useEffect(() => {
        if (!shown)
            return undefined;
        const onKey = (event) => {
            if (event.key !== "Escape")
                return;
            event.preventDefault();
            event.stopPropagation();
            setDismissed(true);
        };
        // the dialog may live in a popup window with its own document
        const owner = root.current.ownerDocument;
        owner.addEventListener("keydown", onKey, true);
        return () => owner.removeEventListener("keydown", onKey, true);
    }, [shown]);
    // not every touch browser takes the focus away on a tap elsewhere
    useEffect(() => {
        if (!focused)
            return undefined;
        const element = root.current;
        const owner = element.ownerDocument;
        const onPointerDown = (event) => {
            if (!element.contains(event.target))
                element.blur();
        };
        owner.addEventListener("pointerdown", onPointerDown);
        return () => owner.removeEventListener("pointerdown", onPointerDown);
    }, [focused]);
    // Moves the tip sideways only when it would leave the window
    useLayoutEffect(() => {
        const element = tip.current;
        element.style.left = "";
        if (!shown)
            return;
        // offsets instead of the tip's own rectangle: a running entrance scale must not falsify them
        const left = root.current.getBoundingClientRect().left + element.offsetLeft;
        const right = left + element.offsetWidth;
        const view = element.ownerDocument.documentElement.clientWidth;
        const shift = right > view - MARGIN ? view - MARGIN - right : 0;
        const clamped = Math.max(shift, MARGIN - left);
        if (clamped !== 0)
            element.style.left = `${element.offsetLeft + clamped}px`;
    }, [shown]);
    const rearmUnless = (stillEngaged) => {
        if (!stillEngaged)
            setDismissed(false);
    };
    return (_jsx("span", { ref: root, className: dismissed ? "info-tip info-tip-dismissed" : "info-tip", tabIndex: 0, role: "note", "aria-label": "Info", "aria-describedby": id, 
        // a tap fires these too, but leaves no pointer resting on the tip
        onPointerEnter: (event) => {
            if (event.pointerType !== "touch")
                setHovered(true);
        }, onPointerLeave: (event) => {
            if (event.pointerType === "touch")
                return;
            setHovered(false);
            rearmUnless(focused);
        }, 
        // runs before the focus: a tap on the already focused tip toggles it
        onPointerDown: (event) => {
            if (event.currentTarget === event.currentTarget.ownerDocument.activeElement)
                setDismissed(!dismissed);
        }, onFocus: () => setFocused(true), onBlur: () => {
            setFocused(false);
            rearmUnless(hovered);
        }, children: _jsx("span", { ref: tip, id: id, className: "info-tip-text", role: "tooltip", children: children }) }));
}
