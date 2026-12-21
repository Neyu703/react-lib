import { useReactLibSelector } from "../../core/hooks.js";
import { NoticeStack } from "./NoticeStack.js";
import { dismissBanner } from "./slice.js";

/** The banners of the `feedback` slice, stacked in the page flow where the app mounts them. */
export function BannerStack() {
  const banners = useReactLibSelector((state) => state.feedback.banners);
  return <NoticeStack items={banners} dismissAction={dismissBanner} />;
}
