/**
 * Calls `handler` when `combo` ("k", "ctrl+k", "ctrl+shift+Backquote") is pressed anywhere in the document, and cancels the browser's
 * own action. Exactly the named modifiers must be held. While `enabled` is false nothing is listened to.
 */
export declare function useHotkey(combo: string, handler: () => void, enabled?: boolean): void;
