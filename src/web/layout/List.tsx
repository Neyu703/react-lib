import { useId, type ReactNode } from "react";

import { CheckIcon } from "../display/icons.js";
import type { ListGroupContract, ListRowContract, SwitchRowContract } from "../../shared/contracts.js";

/** A titled block of rows on one shared surface, separated by hairlines. */
export function ListGroup({ title, footer, children, className }: ListGroupContract & { className?: string }) {
  const titleId = useId();
  return (
    <div role="group" className={["option-group", className].filter(Boolean).join(" ")} aria-labelledby={title ? titleId : undefined}>
      {title && <h3 id={titleId}>{title}</h3>}
      <div className="option-group-body">{children}</div>
      {footer && <p>{footer}</p>}
    </div>
  );
}

const tile = (icon: ReactNode, color: string | undefined): ReactNode =>
  icon ? (
    <span className="option-row-icon" style={{ backgroundColor: color }} aria-hidden="true">
      {icon}
    </span>
  ) : null;

/** A row that opens a page, picks a value, does something or only shows a value. */
export function ListRow({ label, value, icon, iconColor, onClick, disabled = false, current = false, trailing }: ListRowContract) {
  const isChoice = trailing === "chosen" || trailing === "unchosen";
  const content = (
    <>
      {tile(icon, iconColor)}
      <span className="option-row-label">{label}</span>
      {value !== undefined && <span className="option-row-value">{value}</span>}
      {trailing === "page" && <span className="option-row-open" aria-hidden="true" />}
      {trailing === "chosen" && <CheckIcon />}
    </>
  );
  if (!onClick) return <div className="option-row">{content}</div>;
  return (
    <button
      type="button"
      className={trailing ? "option-row" : "option-row option-row-action"}
      disabled={disabled}
      role={isChoice ? "radio" : undefined}
      aria-checked={isChoice ? trailing === "chosen" : undefined}
      aria-current={current ? "page" : undefined}
      onClick={() => onClick()}
    >
      {content}
    </button>
  );
}

/** A row that switches something on or off; the whole row is the target. */
export function SwitchRow({ label, checked, onChange, icon, iconColor, disabled = false }: SwitchRowContract) {
  return (
    <label className="option-row switch">
      {tile(icon, iconColor)}
      <span className="option-row-label">{label}</span>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}
