import { useId, type ReactNode } from "react";

import { classes } from "../motion.js";

export type RadioGroupProps = {
  label: string;
  /** [value, content] */
  options: [string, ReactNode][];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

/** Radio buttons whose dot wobbles like jelly when picked. */
export function RadioGroup({ label, options, value, onChange, disabled, className }: RadioGroupProps) {
  const name = useId();
  return (
    <fieldset className={classes("fx-radio", className)} disabled={disabled}>
      <legend>{label}</legend>
      {options.map(([key, content]) => (
        <label key={key}>
          <input type="radio" name={name} value={key} checked={value === key} onChange={() => onChange(key)} />
          <span>{content}</span>
        </label>
      ))}
    </fieldset>
  );
}
