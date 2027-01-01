import { type CSSProperties, type ReactNode, useId, useRef, useState } from "react";

import { useDismiss } from "../../web/hooks/useDismiss.js";
import { classes } from "../motion.js";

export type MenuEntry = {
  id: string;
  label: string;
  /** Second line, shown by the cards variant. */
  detail?: ReactNode;
  /** Colour of a bubble or a card. */
  tone?: string;
  onSelect: () => void;
};

export type RevealMenuProps = {
  /** Text and accessible name of the button. */
  label: string;
  entries: readonly MenuEntry[];
  /** stagger: a sheet slides out, big entries follow one by one. bubble: pills pop up. cards: a bar unfolds into cards. */
  variant?: "stagger" | "bubble" | "cards";
  className?: string;
};

/** A button that reveals a set of destinations. The same button closes it, as do Escape and a click outside. */
export function RevealMenu({ label, entries, variant = "stagger", className }: RevealMenuProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const id = useId();
  const dismiss = (): void => {
    setOpen(false);
    if (root.current!.contains(document.activeElement)) toggle.current!.focus();
  };
  useDismiss(open, dismiss, toggle, root);
  return (
    <div ref={root} className={classes("fx-menu", `fx-menu-${variant}`, open && "fx-open", className)}>
      <button
        ref={toggle}
        type="button"
        className="fx-plain fx-menu-toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        <span className="fx-menu-icon" aria-hidden="true">
          <i />
          <i />
        </span>
        {label}
      </button>
      <ul id={id} className="fx-menu-panel" inert={!open}>
        {entries.map((entry, at) => (
          <li key={entry.id} style={{ "--fx-at": at, "--fx-tone": entry.tone } as CSSProperties}>
            <button
              type="button"
              className="fx-plain"
              onClick={() => {
                setOpen(false);
                toggle.current!.focus();
                entry.onSelect();
              }}
            >
              <span>{entry.label}</span>
              {entry.detail ? <small>{entry.detail}</small> : null}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
