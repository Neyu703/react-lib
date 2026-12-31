import { useState, type CSSProperties } from "react";

import { classes } from "../motion.js";

export type Chapter = { id: string; label: string };

export type ChapterRailProps = {
  chapters: Chapter[];
  /** id of the chapter in view. */
  current: string;
  onSelect: (id: string) => void;
  label?: string;
  className?: string;
};

/** A slim rail of ticks for the chapters of a long page. Ticks near the pointer grow and show their name. */
export function ChapterRail({ chapters, current, onSelect, label = "Kapitel", className }: ChapterRailProps) {
  const [near, setNear] = useState<number | null>(null);
  return (
    <nav className={classes("fx-rail", className)} aria-label={label} onPointerLeave={() => setNear(null)}>
      {chapters.map((chapter, at) => (
        <button
          key={chapter.id}
          type="button"
          className="fx-plain"
          aria-current={chapter.id === current ? "location" : undefined}
          data-near={at === near || undefined}
          style={{ "--fx-near": near === null ? 0 : Math.max(0, 1 - Math.abs(at - near) / 3) } as CSSProperties}
          onPointerEnter={() => setNear(at)}
          onFocus={() => setNear(at)}
          onBlur={() => setNear(null)}
          onClick={() => onSelect(chapter.id)}
        >
          <i aria-hidden="true" />
          <span>{chapter.label}</span>
        </button>
      ))}
    </nav>
  );
}
