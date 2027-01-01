import type { ProgressBarContract } from "../../shared/contracts.js";
import { clampPercent } from "../../shared/defaults.js";

/** A bar for a known share of work (`value`) or, without `value`, one that slides while work is unknown. */
export function ProgressBar({ value, label }: ProgressBarContract) {
  if (value === undefined) {
    return (
      <div role="progressbar" aria-label={label} className="progress-bar progress-bar-indeterminate">
        <span />
      </div>
    );
  }
  const percent = clampPercent(value);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="progress-bar"
    >
      <span style={{ width: `${percent}%` }} />
    </div>
  );
}
