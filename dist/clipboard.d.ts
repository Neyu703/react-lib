/** Puts `text` on the clipboard; rejects when neither the clipboard API nor the fallback works. */
export declare function copyText(text: string): Promise<void>;
