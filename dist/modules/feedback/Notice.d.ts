import type { NoticeProps } from "./types.js";
/** One message with a tone. `error` and `warning` use `role="alert"`, the others `role="status"`. `action` adds a button, `onDismiss` a close button. */
export declare function Notice({ tone, children, action, onDismiss, dismissLabel, className, ref }: NoticeProps): import("react").JSX.Element;
