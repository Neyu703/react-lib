import type { SelectHTMLAttributes } from "react";

import type { SelectContract } from "../../shared/contracts.js";

type Props<T extends string> = Omit<SelectHTMLAttributes<HTMLSelectElement>, "children" | "defaultValue" | "multiple" | "onChange" | "value"> &
  SelectContract<T>;

/** Native select with the lib look; use inside `Float` for a floating label, otherwise `label` is the accessible name. */
export function Select<T extends string>({ id, label, value, onChange, options, className, ...attributes }: Props<T>) {
  return (
    <select
      id={id}
      className={["select", className ?? ""].filter(Boolean).join(" ")}
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      {...attributes}
    >
      {options.map(([optionValue, optionLabel, disabled]) => (
        <option
          key={optionValue}
          value={optionValue}
          disabled={disabled}
        >
          {optionLabel}
        </option>
      ))}
    </select>
  );
}
