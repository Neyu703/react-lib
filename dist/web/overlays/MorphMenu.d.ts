import type { MorphMenuContract } from "../../shared/contracts.js";
type Props = MorphMenuContract & {
    className?: string;
};
/**
 * A button that stretches into its menu and shrinks back. By keyboard: Enter, Space and the arrow keys open it, arrows,
 * Home and End move, Escape and Tab close it. It never moves what is around it; an ancestor that clips also clips the menu.
 */
export declare function MorphMenu({ label, items, onSelect, icon, disabled, id, className }: Props): import("react").JSX.Element;
export {};
