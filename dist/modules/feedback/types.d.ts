import type { ActionCreatorWithPayload } from "@reduxjs/toolkit";
import type { Ref } from "react";
import type { FeedbackAction, FeedbackKind, NoticeContract } from "../../shared/contracts.js";
export type { FeedbackAction, FeedbackKind };
export interface NoticeProps extends NoticeContract {
    className?: string;
    ref?: Ref<HTMLDivElement>;
}
/** Payload of `showBanner` and `showToast`. */
export interface FeedbackMessage {
    kind: FeedbackKind;
    text: string;
    /**
     * Removes the message after this many milliseconds; `"auto"` derives the time from the text length. Without it, the
     * message stays until dismissed. Toasts of kind `error` or `warning` always stay.
     */
    autoHideMs?: number | "auto";
}
/** A stored message; `id` is what `dismissBanner` and `dismissToast` take. */
export interface FeedbackItem extends FeedbackMessage {
    id: number;
    /** How often this toast was shown while still open; missing means once. */
    count?: number;
}
export interface NoticeStackProps {
    items: readonly FeedbackItem[];
    /** Action creator that removes one item by id; called on close and on auto-hide. */
    dismissAction: ActionCreatorWithPayload<number>;
    className?: string;
    /** Shows only the newest messages up to this number; older ones wait and show up as room frees. */
    maxVisible?: number;
    /** Self-closing messages show their remaining time as a line and have no close button (toasts). */
    countdown?: boolean;
    /** Changes whenever the stack was moved in the document; pointer and focus pauses are then forgotten. */
    moves?: number;
}
