import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";

import { classes, reducedMotion } from "../motion.js";

export type DockItem = {
  id: string;
  /** Accessible name, also shown as a bubble above the item. */
  label: string;
  icon: ReactNode;
  active?: boolean;
  /** Colour of the tile in the glass variant. */
  tone?: string;
  onSelect: () => void;
};

export type DockProps = {
  items: readonly DockItem[];
  /** Accessible name of the bar. */
  label: string;
  /** Size of the item under the mouse, as a factor. */
  zoom?: number;
  /** "glass": coloured tiles behind frosted panes. */
  variant?: "plain" | "glass";
  className?: string;
};

const REACH = 120;

/** A bar of icon buttons that swell as the mouse comes near and push their neighbours aside. */
export function Dock({ items, label, zoom = 1.5, variant = "plain", className }: DockProps) {
  const ref = useRef<HTMLElement>(null);
  // Resting centres, taken while nothing is shifted: measuring moving buttons would feed back into itself
  const rest = useRef<number[]>(null);
  const buttons = (): HTMLButtonElement[] => [...ref.current!.querySelectorAll("button")];
  const spread = (pointer: number): void => {
    const all = buttons();
    rest.current ??= all.map((button) => {
      const box = button.getBoundingClientRect();
      return box.left + box.width / 2;
    });
    const scales = rest.current.map((centre) => {
      const near = Math.max(0, 1 - Math.abs(pointer - centre) / REACH);
      return 1 + (zoom - 1) * near;
    });
    const extras = all.map((button, at) => (scales[at]! - 1) * (button.offsetWidth || 44));
    const total = extras.reduce((sum, extra) => sum + extra, 0);
    let before = -total / 2;
    all.forEach((button, at) => {
      button.style.setProperty("--fx-zoom", scales[at]!.toFixed(3));
      button.style.setProperty("--fx-shift", `${(before + extras[at]! / 2).toFixed(1)}px`);
      before += extras[at]!;
    });
    ref.current!.style.setProperty("--fx-grow", `${(total / 2).toFixed(1)}px`);
  };
  const settle = (): void => {
    for (const button of buttons()) {
      button.style.removeProperty("--fx-zoom");
      button.style.removeProperty("--fx-shift");
    }
    ref.current!.style.removeProperty("--fx-grow");
    rest.current = null;
  };
  const move = (event: PointerEvent): void => {
    if (event.pointerType === "mouse" && !reducedMotion()) spread(event.clientX);
  };
  return (
    <nav
      ref={ref}
      className={classes("fx-dock", variant === "glass" && "fx-dock-glass", className)}
      aria-label={label}
      onPointerMove={move}
      onPointerLeave={settle}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-label={item.label}
          aria-current={item.active ? "page" : undefined}
          style={item.tone ? ({ "--fx-tone": item.tone } as CSSProperties) : undefined}
          onClick={item.onSelect}
        >
          <span className="fx-dock-icon">{item.icon}</span>
          <span className="fx-dock-label" aria-hidden="true">
            {item.label}
          </span>
        </button>
      ))}
    </nav>
  );
}
