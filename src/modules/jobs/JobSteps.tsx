import { formatDuration } from "../../shared/format.js";
import type { JobStep } from "./types.js";

const STEP_ICONS: Record<JobStep["status"], string> = {
  pending: "○",
  running: "◔",
  done: "✓",
  failed: "✕",
  skipped: "–",
};

const STEP_NAMES: Record<JobStep["status"], string> = {
  pending: "ausstehend",
  running: "läuft",
  done: "erledigt",
  failed: "fehlgeschlagen",
  skipped: "übersprungen",
};

/** Zeigt Schritte, Zähler und Dauer eines Vorgangs an. Die App liefert die Schritte. */
export function JobSteps({ steps, id }: { steps: readonly JobStep[]; id?: string }) {
  return (
    <ol id={id} className="job-steps">
      {steps.map((step, index) => (
        <li key={index} className={`job-step ${step.status}`}>
          <span className="job-icon" role="img" aria-label={STEP_NAMES[step.status]}>{STEP_ICONS[step.status]}</span>
          <span className="job-label">
            {step.label}
            {step.total ? ` (${Math.min(step.current ?? 0, step.total)} von ${step.total})` : ""}
            {step.detail ? <span className="job-detail">{step.detail}</span> : null}
          </span>
          <span className="job-duration">
            {step.duration_ms === null ? "" : formatDuration(step.duration_ms)}
          </span>
        </li>
      ))}
    </ol>
  );
}
