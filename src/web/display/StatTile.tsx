import type { ReactNode } from "react";
import type { StatTileContract } from "../../shared/contracts.js";
import { STAT_ARROWS } from "../../shared/defaults.js";

export type { StatChange } from "../../shared/contracts.js";
export type StatTileProps = StatTileContract & { className?: string };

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
          <span aria-hidden="true">{STAT_ARROWS[change.direction]}</span> {change.text}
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
