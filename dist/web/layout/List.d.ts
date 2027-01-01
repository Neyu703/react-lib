import type { ListGroupContract, ListRowContract, SwitchRowContract } from "../../shared/contracts.js";
/** A titled block of rows on one shared surface, separated by hairlines. */
export declare function ListGroup({ title, footer, children, className }: ListGroupContract & {
    className?: string;
}): import("react").JSX.Element;
/** A row that opens a page, picks a value, does something or only shows a value. */
export declare function ListRow({ label, value, icon, iconColor, onClick, disabled, current, trailing }: ListRowContract): import("react").JSX.Element;
/** A row that switches something on or off; the whole row is the target. */
export declare function SwitchRow({ label, checked, onChange, icon, iconColor, disabled }: SwitchRowContract): import("react").JSX.Element;
