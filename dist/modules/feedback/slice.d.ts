import { type PayloadAction } from "@reduxjs/toolkit";
import type { FeedbackItem, FeedbackMessage } from "./types.js";
export interface FeedbackState {
    /** Id for the next banner or toast; shared by both lists so an id is unique in the store. */
    nextId: number;
    /** Banners stay at the top of the page, oldest first. */
    banners: FeedbackItem[];
    /** Toasts are short notices, oldest first. */
    toasts: FeedbackItem[];
}
export declare const { showBanner, dismissBanner, showToast, dismissToast }: import("@reduxjs/toolkit").CaseReducerActions<{
    showBanner: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<FeedbackState>, { payload }: PayloadAction<FeedbackMessage>) => void;
    dismissBanner: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<FeedbackState>, { payload }: PayloadAction<number>) => void;
    showToast: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<FeedbackState>, { payload }: PayloadAction<FeedbackMessage>) => void;
    dismissToast: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<FeedbackState>, { payload }: PayloadAction<number>) => void;
}, "feedback">;
export declare const feedbackReducer: import("@reduxjs/toolkit").Reducer<FeedbackState>;
