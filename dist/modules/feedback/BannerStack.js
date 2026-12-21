import { jsx as _jsx } from "react/jsx-runtime";
import { useReactLibSelector } from "../../core/hooks.js";
import { NoticeStack } from "./NoticeStack.js";
import { dismissBanner } from "./slice.js";
/** The banners of the `feedback` slice, stacked in the page flow where the app mounts them. */
export function BannerStack() {
    const banners = useReactLibSelector((state) => state.feedback.banners);
    return _jsx(NoticeStack, { items: banners, dismissAction: dismissBanner });
}
