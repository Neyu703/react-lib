import { BannerStack } from "./BannerStack.js";
import { Notice } from "./Notice.js";
import { ToastStack } from "./ToastStack.js";
/** Module form: `reducerKey` + `reducer` for `createReactLibReducers`, `components` for the UI. */
export declare const feedbackModule: {
    readonly reducerKey: "feedback";
    readonly reducer: import("@reduxjs/toolkit").Reducer<import("./slice.js").FeedbackState>;
    readonly components: {
        readonly Notice: typeof Notice;
        readonly BannerStack: typeof BannerStack;
        readonly ToastStack: typeof ToastStack;
    };
};
export { BannerStack } from "./BannerStack.js";
export { Notice } from "./Notice.js";
export { ToastStack } from "./ToastStack.js";
export { dismissBanner, dismissToast, showBanner, showToast, type FeedbackState } from "./slice.js";
export type { FeedbackAction, FeedbackKind, FeedbackMessage, NoticeProps } from "./types.js";
