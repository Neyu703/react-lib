import { type ReactNode } from "react";
export type ContextSubmenuProps = {
    label: ReactNode;
    disabled?: boolean;
    /** Buttons with `role="menuitem"`, like in `ContextMenu`. */
    children: ReactNode;
};
/** A resting pointer counts as "arrived somewhere else" after this long. */
export declare const SUBMENU_REST_MS = 50;
/** An entry of a `ContextMenu` that opens a second menu beside it, by hover, click, touch or ArrowRight.
 *  It stays open while the pointer heads for it, even across other entries. */
export declare function ContextSubmenu({ label, disabled, children }: ContextSubmenuProps): import("react").JSX.Element;
