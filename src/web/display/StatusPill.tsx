import type { StatusPillContract } from "../../shared/contracts.js";


/** A small coloured pill for a state (ok, warning, failure, neutral). */
export function StatusPill({ tone, live, className, children }: StatusPillContract & { className?: string }) {
  return (
    <span
      role={live ? "status" : undefined}
      className={["status-pill", `status-pill-${tone}`, className ?? ""].filter(Boolean).join(" ")}
    >
      {children}
    </span>
  );
}
