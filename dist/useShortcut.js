import { useEffect, useRef } from "react";
/**
 * Whether `event` is the key combination `combo`, e.g. "Mod+S" or "Ctrl+Shift+Enter".
 * Tokens: Ctrl, Alt, Shift, Meta (exact modifier match); Mod (Ctrl or Meta, for Windows and Mac).
 * The key is compared case-insensitively with `event.key`.
 */
export function matchesShortcut(combo, event) {
    const tokens = combo.split("+").map((token) => token.trim().toLowerCase());
    const key = tokens[tokens.length - 1];
    const wants = (name) => tokens.includes(name);
    const altAndShiftOk = wants("alt") === event.altKey && wants("shift") === event.shiftKey;
    const modifierOk = wants("mod")
        ? (event.ctrlKey || event.metaKey) && altAndShiftOk
        : wants("ctrl") === event.ctrlKey && wants("meta") === event.metaKey && altAndShiftOk;
    return modifierOk && event.key.toLowerCase() === key;
}
/**
 * Runs `handler` when the key combination is pressed anywhere in the document, e.g. `useShortcut("Mod+S", save)`.
 * The latest handler is used; the listener is removed on unmount.
 */
export function useShortcut(combo, handler, options = {}) {
    const latest = useRef(handler);
    latest.current = handler;
    const preventDefault = options.preventDefault ?? true;
    useEffect(() => {
        const onKey = (event) => {
            if (!matchesShortcut(combo, event))
                return;
            if (preventDefault)
                event.preventDefault();
            latest.current(event);
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [combo, preventDefault]);
}
