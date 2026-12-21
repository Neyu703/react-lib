import type { FeedbackItem, FeedbackMessage } from "./types.js";
export interface FeedbackState {
    /** Id for the next banner or toast; shared by both lists so an id is unique in the store. */
    nextId: number;
    /** Banners stay at the top of the page, oldest first. */
    banners: FeedbackItem[];
    /** Toasts are short notices, oldest first. */
    toasts: FeedbackItem[];
}
export declare const showBanner: import("@reduxjs/toolkit").ActionCreatorWithPayload<FeedbackMessage, "feedback/showBanner">, dismissBanner: import("@reduxjs/toolkit").ActionCreatorWithPayload<number, "feedback/dismissBanner">, showToast: import("@reduxjs/toolkit").ActionCreatorWithPayload<FeedbackMessage, "feedback/showToast">, dismissToast: import("@reduxjs/toolkit").ActionCreatorWithPayload<number, "feedback/dismissToast">;
export declare const feedbackReducer: import("@reduxjs/toolkit").Reducer<FeedbackState>;
