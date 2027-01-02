import type { CompareSliderContract } from "../../shared/contracts.js";
type Props = CompareSliderContract & {
    className?: string;
};
/**
 * Two pictures on top of each other, parted by a line that is dragged sideways; its ends lag behind, so it bends and
 * swings back. Also: tap, arrow keys, Page up/down, Home and End. Vertical swipes still scroll the page.
 */
export declare function CompareSlider({ label, before, after, value, onChange, beforeLabel, afterLabel, disabled, id, className, }: Props): import("react").JSX.Element;
export {};
