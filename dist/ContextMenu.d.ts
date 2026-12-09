import { type ReactNode } from "react";
type Props = {
    /** Viewport position of the click; the menu is moved inside the window at the right and bottom edge. */
    x: number;
    y: number;
    onClose: () => void;
    title?: ReactNode;
    id?: string;
    titleId?: string;
    className?: string;
    children: ReactNode;
};
/** The right-click menu: buttons with `role="menuitem"` as children. Closes on a click outside, Escape and when the window loses focus. */
export declare function ContextMenu({ x, y, onClose, title, id, titleId, className, children }: Props): import("react").JSX.Element;
/** A thin line between groups of menu items. */
export declare function ContextMenuSeparator(): import("react").JSX.Element;
export {};
