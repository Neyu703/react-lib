import type { CSSProperties, PointerEvent } from "react";

import { classes } from "../motion.js";
import type { MenuEntry } from "./RevealMenu.js";

export type FlowingMenuProps = {
  label: string;
  entries: readonly MenuEntry[];
  className?: string;
};

/** Which edge the pointer crossed: -1 top, 1 bottom. */
const edge = (event: PointerEvent): number => {
  const box = event.currentTarget.getBoundingClientRect();
  return event.clientY < box.top + box.height / 2 ? -1 : 1;
};

/** Big rows; a band of running text slides in from the edge the pointer came through and leaves the same way. */
export function FlowingMenu({ label, entries, className }: FlowingMenuProps) {
  const from = (event: PointerEvent<HTMLButtonElement>): void =>
    event.currentTarget.style.setProperty("--fx-from", String(edge(event)));
  return (
    <nav className={classes("fx-flow", className)} aria-label={label}>
      <ul>
        {entries.map((entry) => (
          <li key={entry.id}>
            <button
              type="button"
              className="fx-plain"
              aria-label={entry.label}
              style={{ "--fx-tone": entry.tone } as CSSProperties}
              onPointerEnter={from}
              onPointerLeave={from}
              onClick={entry.onSelect}
            >
              <span>{entry.label}</span>
              <span className="fx-flow-band" aria-hidden="true">
                <span>
                  {Array.from({ length: 8 }, (_, at) => (
                    <b key={at}>
                      {entry.label} {entry.detail ?? "•"}
                    </b>
                  ))}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
