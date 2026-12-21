import { useEffect, useRef } from "react";
/** Splits "ctrl+shift+k" into modifiers and key; the key is compared with `event.key` and `event.code`, ignoring case ("ctrl+Backquote"). */
function parseCombo(combo) {
    const modifiers = combo.toLowerCase().split("+");
    const key = modifiers.pop(); // split always returns at least one part
    const has = (modifier) => modifiers.includes(modifier);
    return {
        ctrl: has("ctrl"),
        alt: has("alt"),
        shift: has("shift"),
        meta: has("meta"),
        key,
    };
}
function matches(event, combo) {
    return (event.ctrlKey === combo.ctrl &&
        event.altKey === combo.alt &&
        event.shiftKey === combo.shift &&
        event.metaKey === combo.meta &&
        (event.key.toLowerCase() === combo.key ||
            event.code.toLowerCase() === combo.key));
}
/**
 * Calls `handler` when `combo` ("k", "ctrl+k", "ctrl+shift+Backquote") is pressed anywhere in the document, and cancels the browser's
 * own action. Exactly the named modifiers must be held. While `enabled` is false nothing is listened to.
 */
export function useHotkey(combo, handler, enabled = true) {
    const latest = useRef(handler);
    latest.current = handler;
    useEffect(() => {
        if (!enabled) {
            return undefined;
        }
        const parsed = parseCombo(combo);
        const onKey = (event) => {
            if (matches(event, parsed)) {
                event.preventDefault();
                latest.current();
            }
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [combo, enabled]);
}
