import type { ListGroupContract, ListRowContract, SwitchRowContract } from "../shared/contracts.js";
import { type NativeIcon } from "./Glyph.js";
/** A titled block of rows on one shared surface, separated by hairlines. */
export declare function ListGroup({ title, footer, children }: ListGroupContract): import("react").JSX.Element;
/** A row that opens a page, picks a value, does something or only shows a value. */
export declare function ListRow({ label, value, icon, iconColor, onClick, disabled, current, trailing, }: Omit<ListRowContract, "icon"> & {
    icon?: NativeIcon;
}): import("react").JSX.Element;
/** A row that switches something on or off; the whole row is the target. */
export declare function SwitchRow({ label, checked, onChange, icon, iconColor, disabled }: Omit<SwitchRowContract, "icon"> & {
    icon?: NativeIcon;
}): import("react").JSX.Element;
