import { useId, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

import { classes } from "../motion.js";
import { Check } from "./icons.js";

export type GlideListProps = {
  label: string;
  /** [value, content, hint?] */
  options: [string, ReactNode, ReactNode?][];
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

/** A list to pick one from, whose highlight glides to whatever you point at or walk to with the arrow keys. */
export function GlideList({ label, options, value, onChange, className }: GlideListProps) {
  const id = useId();
  const chosen = options.findIndex(([key]) => key === value);
  const [at, setAt] = useState<number | null>(null);
  const active = at ?? Math.max(0, chosen);

  const key = (event: KeyboardEvent): void => {
    const last = options.length - 1;
    const next = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last }[event.key];
    if (next !== undefined) {
      event.preventDefault();
      setAt(next);
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      const option = options[active];
      if (option) onChange(option[0]);
    }
  };

  return (
    <div
      className={classes("fx-glide", className)}
      role="listbox"
      tabIndex={0}
      aria-label={label}
      aria-activedescendant={options.length ? `${id}-${active}` : undefined}
      data-pointed={at === null ? undefined : true}
      style={{ "--fx-at": active } as CSSProperties}
      onKeyDown={key}
      onPointerLeave={() => setAt(null)}
      onBlur={() => setAt(null)}
    >
      {options.length ? <span className="fx-glide-light" aria-hidden="true" /> : null}
      {options.map(([option, content, hint], index) => (
        <div
          key={option}
          id={`${id}-${index}`}
          role="option"
          aria-selected={index === chosen}
          data-active={index === active || undefined}
          onPointerEnter={() => setAt(index)}
          onClick={() => onChange(option)}
        >
          <span>{content}</span>
          {hint ? <small>{hint}</small> : null}
          <i aria-hidden="true">{index === chosen ? <Check /> : null}</i>
        </div>
      ))}
    </div>
  );
}
