type Props = {
  /** Percent done, 0 to 100 (values outside are clamped). Leave out for an indeterminate bar. */
  value?: number;
  /** Accessible name of the bar; the app says what is progressing. */
  label: string;
};

/** A bar for a known share of work (`value`) or, without `value`, one that slides while work is unknown. */
export function ProgressBar({ value, label }: Props) {
  if (value === undefined) {
    return (
      <div role="progressbar" aria-label={label} className="progress-bar progress-bar-indeterminate">
        <span />
      </div>
    );
  }
  const percent = Math.min(100, Math.max(0, value));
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
