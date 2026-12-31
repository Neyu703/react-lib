import type { NoticeContract } from "../shared/contracts.js";
/** One message with a tone; the icon carries the colour, the text stays readable. */
export declare function Notice({ tone, children, action, onDismiss, dismissLabel }: NoticeContract): import("react").JSX.Element;
