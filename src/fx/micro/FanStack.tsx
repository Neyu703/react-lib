import { useState, type CSSProperties, type ReactNode } from "react";

import { classes } from "../motion.js";

export type FanItem = {
  /** Name of the item, also its tooltip. */
  label: string;
  content: ReactNode;
  href?: string;
};

export type FanStackProps = {
  /** Name of the whole stack, e.g. "3 Quellen". */
  label: string;
  items: FanItem[];
  /** pins: round avatars that spread in a row. cards: sources that fan out. folder: files that float out of a folder. */
  variant?: "pins" | "cards" | "folder";
  /** pins only: how many are shown before the rest is counted. */
  max?: number;
  className?: string;
};

/** A pile that spreads out when pointed at, focused or pressed, so every item can be picked. */
export function FanStack({ label, items, variant = "cards", max = 5, className }: FanStackProps) {
  const [open, setOpen] = useState(false);
  const shown = variant === "pins" ? items.slice(0, max) : items;
  const rest = items.length - shown.length;
  return (
    <div
      className={classes("fx-fanstack", className)}
      data-variant={variant}
      data-open={open || undefined}
      style={{ "--fx-count": shown.length } as CSSProperties}
      onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setOpen(false)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
    >
      <ul>
        {shown.map((item, at) => {
          const Tag = item.href ? "a" : "span";
          return (
            <li key={item.label} style={{ "--fx-at": at } as CSSProperties}>
              <Tag
                className="fx-fanstack-item"
                href={item.href}
                title={item.label}
                aria-label={item.label}
                {...(item.href ? {} : { tabIndex: 0, role: "img" })}
                onFocus={() => setOpen(true)}
              >
                {item.content}
              </Tag>
            </li>
          );
        })}
      </ul>
      <button type="button" className="fx-fanstack-toggle fx-plain" aria-expanded={open} onClick={() => setOpen(!open)}>
        {rest > 0 ? `+${rest} · ${label}` : label}
      </button>
    </div>
  );
}
