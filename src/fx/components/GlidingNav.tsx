import { useLayoutEffect, useRef, useState } from "react";

import { classes } from "../motion.js";

export type NavEntry = {
  id: string;
  label: string;
};

export type GlidingNavProps = {
  /** Accessible name. */
  label: string;
  entries: readonly NavEntry[];
  active: string;
  onSelect: (id: string) => void;
  /** pill: a pill glides over. goo: it stretches like a drop and throws bubbles. line: a column with a sliding line. */
  variant?: "pill" | "goo" | "line";
  className?: string;
};

/** Navigation whose marker travels from the old entry to the new one. */
export function GlidingNav({ label, entries, active, onSelect, variant = "pill", className }: GlidingNavProps) {
  const ref = useRef<HTMLElement>(null);
  const [box, setBox] = useState({ x: 0, y: 0, width: 0, height: 0 });
  // Counts the switches, so the bubbles start again each time
  const [pops, setPops] = useState(0);
  const ids = entries.map((entry) => entry.id).join();

  useLayoutEffect(() => {
    const element = ref.current!;
    const measure = (): void => {
      const current = element.querySelector<HTMLElement>("[aria-current]");
      setBox(
        current
          ? { x: current.offsetLeft, y: current.offsetTop, width: current.offsetWidth, height: current.offsetHeight }
          : { x: 0, y: 0, width: 0, height: 0 },
      );
    };
    measure();
    if (typeof ResizeObserver !== "function") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [active, ids]);

  return (
    <nav ref={ref} className={classes("fx-nav", `fx-nav-${variant}`, className)} aria-label={label}>
      <span
        className="fx-nav-marker"
        aria-hidden="true"
        style={{ translate: `${box.x}px ${box.y}px`, width: box.width, height: box.height }}
      >
        {variant === "goo" && pops > 0 ? (
          <span key={pops} className="fx-nav-bubbles">
            {Array.from({ length: 6 }, (_, at) => (
              <i key={at} />
            ))}
          </span>
        ) : null}
      </span>
      {entries.map((entry) => (
        <button
          key={entry.id}
          type="button"
          className="fx-plain"
          aria-current={entry.id === active ? "page" : undefined}
          onClick={() => {
            if (entry.id === active) return;
            setPops(pops + 1);
            onSelect(entry.id);
          }}
        >
          {entry.label}
        </button>
      ))}
    </nav>
  );
}
