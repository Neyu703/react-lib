import { type KeyboardEvent as ReactKeyboardEvent, type ReactNode, type RefObject, useEffect, useId, useLayoutEffect, useRef } from "react";
import { useFocusScope } from "../hooks/useFocusScope.js";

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

const ENABLED_ITEMS = '[role="menuitem"]:not(:disabled):not([hidden])';

/** The enabled items of this menu level, without those of submenus inside it. */
export const ownItems = (menu: HTMLElement): HTMLElement[] =>
  [...menu.querySelectorAll<HTMLElement>(ENABLED_ITEMS)].filter((item) => item.closest('[role="menu"]') === menu);

/** Moves the focus for ArrowUp, ArrowDown, Home or End, wrapping at both ends. */
export function focusByKey(items: HTMLElement[], key: string): void {
  const at = items.indexOf(document.activeElement as HTMLElement);
  const target =
    key === "Home" ? 0
    : key === "End" ? items.length - 1
    : key === "ArrowDown" ? (at + 1) % items.length
    : at <= 0 ? items.length - 1 : at - 1;
  items[target]?.focus();
}

/** The right-click menu: buttons with `role="menuitem"` as children. Closes on a click outside, Escape, Tab and when the window loses focus.
 *  By keyboard: the menu takes the focus when it opens; arrow keys, Home and End move between the enabled items, Enter and Space press one,
 *  and the focus returns to where it was when the menu closes. */
export function ContextMenu({ x, y, onClose, title, id, titleId, className, anchorRef, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const ownTitleId = useId();
  const nameId = titleId ?? ownTitleId;

  useEffect(() => {
    const hide = (event: Event): void => {
      const target = event.target as Node;
      if (event.type === "click" && (ref.current?.contains(target) || anchorRef?.current?.contains(target))) return;
      onClose();
    };
    // capture: Escape closes only the menu, not a surrounding dialog
    const key = (event: KeyboardEvent): void => {
      // an open submenu closes itself first
      if (event.key !== "Escape" || (event.target as Element).closest?.(".context-submenu-menu")) return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    };
    document.addEventListener("click", hide);
    document.addEventListener("keydown", key, true);
    window.addEventListener("blur", hide);
    return () => {
      document.removeEventListener("click", hide);
      document.removeEventListener("keydown", key, true);
      window.removeEventListener("blur", hide);
    };
  }, [onClose, anchorRef]);

  useFocusScope(ref);

  const moveFocus = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
    if (event.key === "Tab") {
      onClose();
      return;
    }
    const items = ownItems(event.currentTarget);
    if (!items.length || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    focusByKey(items, event.key);
  };

  useLayoutEffect(() => {
    const element = ref.current as HTMLDivElement;
    const left = Math.max(0, Math.min(x, window.innerWidth - element.offsetWidth));
    const top = Math.max(0, Math.min(y, window.innerHeight - element.offsetHeight));
    element.style.left = `${left}px`;
    element.style.top = `${top}px`;
    // it grows out of the click point, also when the window edge moved it
    element.style.transformOrigin = `${x - left}px ${y - top}px`;
  }, [x, y]);

  return (
    <div
      ref={ref}
      id={id}
      className={["context-menu", className ?? ""].filter(Boolean).join(" ")}
      role="menu"
      aria-labelledby={title ? nameId : undefined}
      tabIndex={-1}
      onKeyDown={moveFocus}
    >
      {title ? (
        <div
          id={nameId}
          className="context-menu-title"
        >
          {title}
        </div>
      ) : null}
      {children}
    </div>
  );
}

/** A thin line between groups of menu items. */
export function ContextMenuSeparator() {
  return <hr className="context-menu-sep" />;
}
