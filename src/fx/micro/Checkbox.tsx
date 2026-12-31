import type { ReactNode } from "react";

import { classes } from "../motion.js";

export type CheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  /** Strikes the text through once ticked, for to-do lists. */
  strike?: boolean;
  disabled?: boolean;
  className?: string;
};

/** A checkbox that squashes and springs while its tick draws itself. */
export function Checkbox({ checked, onChange, children, strike, disabled, className }: CheckboxProps) {
  return (
    <label className={classes("fx-check", className)} data-strike={strike || undefined}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path d="M6 12.5l4 4 8-9" pathLength={1} />
      </svg>
      <span>{children}</span>
    </label>
  );
}
