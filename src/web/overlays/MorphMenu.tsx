import { type KeyboardEvent as ReactKeyboardEvent, useCallback, useEffect, useId, useRef, useState } from "react";

import type { MorphMenuContract } from "../../shared/contracts.js";
import { PlusIcon } from "../display/icons.js";
import { useDismiss } from "../hooks/useDismiss.js";
import { focusByKey, ownItems } from "./ContextMenu.js";

type Props = MorphMenuContract & { className?: string };

interface Opened {
  /** Size of the menu, measured when it opens. */
  width: number;
  height: number;
  /** Grows upwards or to the left, where the window has no room below or to the right. */
  up: boolean;
  end: boolean;
  first: "ArrowDown" | "ArrowUp";
}

/**
 * A button that stretches into its menu and shrinks back. By keyboard: Enter, Space and the arrow keys open it, arrows,
 * Home and End move, Escape and Tab close it. It never moves what is around it; an ancestor that clips also clips the menu.
 */
export function MorphMenu({ label, items, onSelect, icon, disabled = false, id, className }: Props) {
  const [opened, setOpened] = useState<Opened | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const triggerId = useId();
  const open = opened !== null && !disabled;

  const close = useCallback(() => setOpened(null), []);
  const focusTrigger = useCallback(() => trigger.current!.focus(), []);
  useDismiss(open, close, root, root, focusTrigger);

  const show = (first: Opened["first"]): void => {
    const box = trigger.current!.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = menu.current!;
    setOpened({
      width,
      height,
      up: box.bottom + height > window.innerHeight && box.top > height,
      end: box.left + width > window.innerWidth && box.right > width,
      first,
    });
  };

  useEffect(() => {
    if (!opened) return;
    // From no item, ArrowDown leads to the first and ArrowUp to the last
    focusByKey(ownItems(menu.current!), opened.first);
  }, [opened]);

  const onMenuKey = (event: ReactKeyboardEvent<HTMLDivElement>): void => {
    if (event.key === "Tab") {
      // back to the button first, so that Tab goes on from there
      focusTrigger();
      close();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    focusByKey(ownItems(event.currentTarget), event.key);
  };

  return (
    <div
      ref={root}
      id={id}
      className={["morph-menu", className ?? ""].filter(Boolean).join(" ")}
      data-open={open || undefined}
      data-up={opened?.up || undefined}
      data-end={opened?.end || undefined}
    >
      {/* holds the place of the button while the surface grows over the page */}
      <span className="morph-menu-size" aria-hidden="true">
        <span className="morph-menu-icon">{icon ?? <PlusIcon />}</span>
        {label}
      </span>
      <div
        className="morph-menu-surface"
        style={open ? { width: `max(100%, ${opened.width + 2}px)`, height: `calc(100% + ${opened.height}px)` } : undefined}
      >
        <button
          ref={trigger}
          id={triggerId}
          type="button"
          className="morph-menu-trigger"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={menuId}
          disabled={disabled}
          onClick={() => (open ? close() : show("ArrowDown"))}
          onKeyDown={(event) => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            event.preventDefault();
            show(event.key);
          }}
        >
          <span className="morph-menu-icon" data-turns={icon === undefined || undefined}>
            {icon ?? <PlusIcon />}
          </span>
          {label}
        </button>
        <div ref={menu} id={menuId} className="morph-menu-list" role="menu" aria-labelledby={triggerId} onKeyDown={onMenuKey}>
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="morph-menu-item"
              role="menuitem"
              tabIndex={-1}
              disabled={item.disabled}
              data-danger={item.danger || undefined}
              onClick={() => {
                // before onSelect: a dialog it opens gives the focus back to the button
                focusTrigger();
                close();
                onSelect(item.id);
              }}
            >
              {item.icon !== undefined ? <span className="morph-menu-icon">{item.icon}</span> : null}
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
