export interface ShortcutOptions {
    /** Calls `preventDefault` on a matching key press (default true), so the browser does not act on it too. */
    preventDefault?: boolean;
}
/**
 * Whether `event` is the key combination `combo`, e.g. "Mod+S" or "Ctrl+Shift+Enter".
 * Tokens: Ctrl, Alt, Shift, Meta (exact modifier match); Mod (Ctrl or Meta, for Windows and Mac).
 * The key is compared case-insensitively with `event.key`.
 */
export declare function matchesShortcut(combo: string, event: KeyboardEvent): boolean;
/**
 * Runs `handler` when the key combination is pressed anywhere in the document, e.g. `useShortcut("Mod+S", save)`.
 * The latest handler is used; the listener is removed on unmount.
 */
export declare function useShortcut(combo: string, handler: (event: KeyboardEvent) => void, options?: ShortcutOptions): void;
