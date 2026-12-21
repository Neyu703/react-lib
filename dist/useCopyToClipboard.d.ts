/** Puts `text` on the clipboard; rejects if neither the clipboard API nor the selection fallback works. */
export declare function copyText(text: string): Promise<void>;
/**
 * `copy(text)` puts the text on the clipboard and resolves to whether it worked; `copied` is true for `resetMs` afterwards
 * (for a "Copied" label on the button).
 */
export declare function useCopyToClipboard(resetMs?: number): {
    copied: boolean;
    copy: (text: string) => Promise<boolean>;
};
