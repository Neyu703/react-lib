import type { ReactNode } from "react";

export type StatChange = {
  /** Readable without the arrow, e.g. "12 % mehr als im Vormonat". */
  text: string;
  direction: "up" | "down" | "same";
  /** Whether the change is good news; without it the text stays neutral. */
  good?: boolean;
};

export type StatTileProps = {
  label: string;
  value: ReactNode;
  unit?: string;
  change?: StatChange;
  /** Below the number, e.g. a `Sparkline`. */
  children?: ReactNode;
  className?: string;
};

const ARROWS: Record<StatChange["direction"], string> = { up: "▲", down: "▼", same: "●" };

/** One key figure with its label and, if wanted, how it changed. */
export function StatTile({ label, value, unit, change, children, className }: StatTileProps) {
  return (
    <div className={["stat-tile", className ?? ""].filter(Boolean).join(" ")}>
      <span className="stat-tile-label">{label}</span>
      <span className="stat-tile-value">
        {value}
        {unit ? <span className="stat-tile-unit"> {unit}</span> : null}
      </span>
      {change ? (
        <span className="stat-tile-change" data-good={change.good}>
          <span aria-hidden="true">{ARROWS[change.direction]}</span> {change.text}
        </span>
      ) : null}
      {children}
    </div>
  );
}

/** Tiles side by side, as many per row as fit. */
export function StatGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={["stat-grid", className ?? ""].filter(Boolean).join(" ")}>{children}</div>;
}
