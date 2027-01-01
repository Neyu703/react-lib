import { type ReactNode, type RefObject } from "react";
type Props = {
    /** Viewport position of the click; the menu is moved inside the window at the right and bottom edge. */
    x: number;
    y: number;
    onClose: () => void;
    title?: ReactNode;
    id?: string;
    titleId?: string;
    className?: string;
    /** The button that toggles the menu: its clicks are left to it, so a second click can close the menu. */
    anchorRef?: RefObject<HTMLElement | null>;
    children: ReactNode;
};
/** The enabled items of this menu level, without those of submenus inside it. */
export declare const ownItems: (menu: HTMLElement) => HTMLElement[];
/** Moves the focus for ArrowUp, ArrowDown, Home or End, wrapping at both ends. */
export declare function focusByKey(items: HTMLElement[], key: string): void;
/** The right-click menu: buttons with `role="menuitem"` as children. Closes on a click outside, Escape, Tab and when the window loses focus.
 *  By keyboard: the menu takes the focus when it opens; arrow keys, Home and End move between the enabled items, Enter and Space press one,
 *  and the focus returns to where it was when the menu closes. */
export declare function ContextMenu({ x, y, onClose, title, id, titleId, className, anchorRef, children }: Props): import("react").JSX.Element;
/** A thin line between groups of menu items. */
export declare function ContextMenuSeparator(): import("react").JSX.Element;
export {};
