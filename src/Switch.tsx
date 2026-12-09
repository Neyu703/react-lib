import type { ReactNode } from "react";

type Props = {
  checked: boolean;
  onChange: (on: boolean) => void;
  id?: string;
  title?: string;
  className?: string;
  children: ReactNode;
};

/** An on/off switch with its text beside it (a checkbox with the role switch). */
export function Switch({ checked, onChange, id, title, className, children }: Props) {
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
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{children}</span>
    </label>
  );
}
