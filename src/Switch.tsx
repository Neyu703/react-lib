import type { ReactNode } from "react";

type Props = {
  checked: boolean;
  onChange: (on: boolean) => void;
  id?: string;
  title?: string;
  className?: string;
  disabled?: boolean;
  children: ReactNode;
  /** squish: a bigger thumb that stretches while pressed and springs over. */
  variant?: "squish";
};

/** An on/off switch with its text beside it (a checkbox with the role switch). */
export function Switch({ checked, onChange, id, title, className, disabled, children, variant }: Props) {
  return (
    <label
      className={["switch", className ?? ""].filter(Boolean).join(" ")}
      title={title}
      data-variant={variant}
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
