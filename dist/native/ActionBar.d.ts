import type { ActionBarContract, BarAction } from "../shared/contracts.js";
import { type NativeIcon } from "./Glyph.js";
export type NativeBarAction = Omit<BarAction, "icon"> & {
    icon: NativeIcon;
};
/** Equal-width actions, icon above text, within reach of the thumb. */
export declare function ActionBar({ label, actions, disabled }: Omit<ActionBarContract, "actions"> & {
    actions: readonly NativeBarAction[];
}): import("react").JSX.Element;
