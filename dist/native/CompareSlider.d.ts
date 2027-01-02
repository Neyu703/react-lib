import type { CompareSliderContract } from "../shared/contracts.js";
/**
 * Two pictures on top of each other, parted by a line that is dragged sideways; its ends lag behind and swing back.
 * A tap moves the line there, a screen reader changes the value by swiping up and down.
 */
export declare function CompareSlider({ label, before, after, value, onChange, beforeLabel, afterLabel, disabled, id, }: CompareSliderContract): import("react").JSX.Element;
