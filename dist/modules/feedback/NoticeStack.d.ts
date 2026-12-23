import type { NoticeStackProps } from "./types.js";
/** Reading time for `autoHideMs: "auto"`: 60 ms per character, at least 4 and at most 10 seconds. */
export declare function autoHideDuration(text: string): number;
/**
 * Renders a list of messages in order; renders nothing while the list is empty. While the pointer is over the stack or
 * the focus is inside it, the auto-hide timers pause and later continue with the remaining time.
 */
export declare function NoticeStack({ items, dismissAction, className, maxVisible }: NoticeStackProps): import("react").JSX.Element | null;
