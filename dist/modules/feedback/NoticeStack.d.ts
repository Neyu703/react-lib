import type { NoticeStackProps } from "./types.js";
/** Reading time for `autoHideMs: "auto"`: 60 ms per character, at least 4 and at most 10 seconds. */
export declare function autoHideDuration(text: string): number;
/**
 * Renders a list of messages in order; renders nothing while the list is empty. While the pointer is over the stack or
 * the focus is inside it, the auto-hide timers pause and later continue with the remaining time.
 *
 * With `countdown` (the toasts), a message fades and rises in when it appears, and one that closes itself shows a
 * shrinking line instead of the close button.
 */
export declare function NoticeStack({ items, dismissAction, className, maxVisible, countdown, moves }: NoticeStackProps): import("react").JSX.Element | null;
