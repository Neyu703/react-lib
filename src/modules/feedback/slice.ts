import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { FeedbackItem, FeedbackMessage } from "./types.js";

export interface FeedbackState {
  /** Id for the next banner or toast; shared by both lists so an id is unique in the store. */
  nextId: number;
  /** Banners stay at the top of the page, oldest first. */
  banners: FeedbackItem[];
  /** Toasts are short notices, oldest first. */
  toasts: FeedbackItem[];
}

const initialState: FeedbackState = { nextId: 1, banners: [], toasts: [] };

const feedbackSlice = createSlice({
  name: "feedback",
  initialState,
  reducers: {
    showBanner: (state, { payload }: PayloadAction<FeedbackMessage>) => {
      state.banners.push({ ...payload, id: state.nextId });
      state.nextId += 1;
    },
    dismissBanner: (state, { payload }: PayloadAction<number>) => {
      state.banners = state.banners.filter((banner) => banner.id !== payload);
    },
    showToast: (state, { payload }: PayloadAction<FeedbackMessage>) => {
      state.toasts.push({ ...payload, id: state.nextId });
      state.nextId += 1;
    },
    dismissToast: (state, { payload }: PayloadAction<number>) => {
      state.toasts = state.toasts.filter((toast) => toast.id !== payload);
    },
  },
});

export const { showBanner, dismissBanner, showToast, dismissToast } = feedbackSlice.actions;
export const feedbackReducer = feedbackSlice.reducer;
