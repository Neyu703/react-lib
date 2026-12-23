import { useReactLibSelector } from "../../core/hooks.js";
import { NoticeStack } from "./NoticeStack.js";
import { dismissToast } from "./slice.js";

/** The toasts of the `feedback` slice, floating in the bottom right corner (`notice-toasts` in the stylesheet). At most three are visible. */
export function ToastStack() {
  const toasts = useReactLibSelector((state) => state.feedback.toasts);
  return <NoticeStack items={toasts} dismissAction={dismissToast} className="notice-toasts" maxVisible={3} />;
}
