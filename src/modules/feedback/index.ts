import { BannerStack } from "./BannerStack.js";
import { Notice } from "./Notice.js";
import { ToastStack } from "./ToastStack.js";
import { feedbackReducer } from "./slice.js";

/** Module form: `reducerKey` + `reducer` for `createReactLibReducers`, `components` for the UI. */
export const feedbackModule = {
  reducerKey: "feedback",
  reducer: feedbackReducer,
  components: { Notice, BannerStack, ToastStack },
} as const;

export { BannerStack } from "./BannerStack.js";
export { Notice } from "./Notice.js";
export { ToastStack } from "./ToastStack.js";
export { dismissBanner, dismissToast, showBanner, showToast, type FeedbackState } from "./slice.js";
export type { FeedbackAction, FeedbackKind, FeedbackMessage, NoticeProps } from "./types.js";
