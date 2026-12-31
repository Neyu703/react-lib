import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";

import { classes, reducedMotion } from "../motion.js";

export type DockItem = {
  id: string;
  /** Accessible name, also shown as tooltip. */
  label: string;
  icon: ReactNode;
  active?: boolean;
  onSelect: () => void;
};

export type DockProps = {
  items: readonly DockItem[];
  /** Accessible name of the bar. */
  label: string;
  /** Size of the item under the mouse, as a factor. */
  zoom?: number;
  className?: string;
};

const REACH = 120;

/** A bar of icon buttons that grow as the mouse comes near. Nothing moves around them. */
export function Dock({ items, label, zoom = 1.4, className }: DockProps) {
  const ref = useRef<HTMLElement>(null);
  const scale = (pointer: number | null): void => {
    for (const button of ref.current!.querySelectorAll<HTMLButtonElement>("button")) {
      const box = button.getBoundingClientRect();
      const distance = pointer === null ? REACH : Math.abs(pointer - box.left - box.width / 2);
      const near = Math.max(0, 1 - distance / REACH);
      button.style.setProperty("--fx-zoom", String(1 + (zoom - 1) * near));
    }
  };
  const move = (event: PointerEvent): void => {
    if (event.pointerType === "mouse" && !reducedMotion()) scale(event.clientX);
  };
  return (
    <nav
      ref={ref}
      className={classes("fx-dock", className)}
      aria-label={label}
      style={{ "--fx-max-zoom": zoom } as CSSProperties}
      onPointerMove={move}
      onPointerLeave={() => scale(null)}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-label={item.label}
          title={item.label}
          aria-current={item.active ? "page" : undefined}
          onClick={item.onSelect}
        >
          {item.icon}
        </button>
      ))}
    </nav>
  );
}
