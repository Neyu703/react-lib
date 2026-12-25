import type { ReactNode } from "react";

type Props = {
  checked: boolean;
  onChange: (on: boolean) => void;
  id?: string;
  title?: string;
  className?: string;
  disabled?: boolean;
  children: ReactNode;
};

/** An on/off switch with its text beside it (a checkbox with the role switch). */
export function Switch({ checked, onChange, id, title, className, disabled, children }: Props) {
  return (
    <label
      className={["switch", className ?? ""].filter(Boolean).join(" ")}
      title={title}
    >
      <input
        type="checkbox"
        role="switch"
        id={id}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{children}</span>
    </label>
  );
}
