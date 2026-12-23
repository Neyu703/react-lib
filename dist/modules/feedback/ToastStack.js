import { jsx as _jsx } from "react/jsx-runtime";
import { createPortal } from "react-dom";
import { useReactLibSelector } from "../../core/hooks.js";
import { NoticeStack } from "./NoticeStack.js";
import { dismissToast } from "./slice.js";
import { useTopLayerHost } from "./useTopLayerHost.js";
/**
 * The toasts of the `feedback` slice, floating in the bottom right corner (`notice-toasts` in the stylesheet) above the
 * page and above open dialogs. At most three are visible; those that close themselves show their remaining time.
 */
export function ToastStack() {
    const toasts = useReactLibSelector((state) => state.feedback.toasts);
    const { host, moves } = useTopLayerHost(toasts.length > 0);
    return createPortal(_jsx(NoticeStack, { items: toasts, dismissAction: dismissToast, className: "notice-toasts", maxVisible: 3, countdown: true, moves: moves }), host);
}
