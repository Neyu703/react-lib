import { type CSSProperties, type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";

import { classes } from "../motion.js";

export type ListEntry = {
  id: string;
  content: ReactNode;
};

export type AnimatedListProps = {
  /** Accessible name. */
  label: string;
  entries: readonly ListEntry[];
  selected?: string;
  onSelect: (id: string) => void;
  className?: string;
};

/** A scrolling list whose rows grow in as they come into view, with a highlight that follows pointer and arrow keys. */
export function AnimatedList({ label, entries, selected, onSelect, className }: AnimatedListProps) {
  const ref = useRef<HTMLUListElement>(null);
  const id = useId();
  const [active, setActive] = useState(0);
  const at = Math.min(active, Math.max(0, entries.length - 1));
  const ids = entries.map((entry) => entry.id).join();

  useEffect(() => {
    const rows = [...ref.current!.children] as HTMLElement[];
    if (typeof IntersectionObserver === "undefined") {
      for (const row of rows) row.classList.add("fx-in");
      return undefined;
    }
    const observer = new IntersectionObserver(
      (seen) => {
        for (const entry of seen) entry.target.classList.toggle("fx-in", entry.isIntersecting);
      },
      { root: ref.current, threshold: 0.4 },
    );
    for (const row of rows) observer.observe(row);
    return () => observer.disconnect();
  }, [ids]);

  const go = (next: number): void => {
    const clamped = Math.min(entries.length - 1, Math.max(0, next));
    setActive(clamped);
    (ref.current!.children[clamped] as HTMLElement | undefined)?.scrollIntoView({ block: "nearest" });
  };
  const keys = (event: KeyboardEvent): void => {
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: entries.length - 1 }[event.key];
    if (next !== undefined) {
      event.preventDefault();
      go(next);
    } else if ((event.key === "Enter" || event.key === " ") && entries[at]) {
      event.preventDefault();
      onSelect(entries[at].id);
    }
  };

  return (
    <ul
      ref={ref}
      className={classes("fx-list", className)}
      role="listbox"
      tabIndex={0}
      aria-label={label}
      aria-activedescendant={entries.length ? `${id}-${at}` : undefined}
      onKeyDown={keys}
    >
      {entries.map((entry, index) => (
        <li
          key={entry.id}
          id={`${id}-${index}`}
          role="option"
          aria-selected={entry.id === selected}
          data-active={index === at || undefined}
          style={{ "--fx-delay": `${Math.min(index, 8) * 45}ms` } as CSSProperties}
          onPointerMove={() => setActive(index)}
          onClick={() => {
            setActive(index);
            onSelect(entry.id);
          }}
        >
          {entry.content}
        </li>
      ))}
    </ul>
  );
}
