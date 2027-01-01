import type { MouseEvent } from "react";
import type { CollapsibleContract } from "../../shared/contracts.js";
import { FOLD } from "../../shared/defaults.js";

type Props = CollapsibleContract & {
  className?: string;
  onMouseOver?: (event: MouseEvent) => void;
  onMouseOut?: (event: MouseEvent) => void;
};

/**
 * A card that folds shut: the content closes over its row height, only the title and the arrow button stay.
 * Controlled: the owner keeps (and, if wanted, stores) the collapsed state.
 */
export function Collapsible({
  collapsed,
  onToggle,
  title,
  id,
  className,
  toggleLabel = FOLD,
  onMouseOver,
  onMouseOut,
  children,
}: Props) {
  return (
    <div
      id={id}
      className={["collapsible-card", className ?? "", collapsed ? "collapsed" : ""]
        .filter(Boolean)
        .join(" ")}
      onMouseOver={onMouseOver}
      onMouseOut={onMouseOut}
    >
      <div className="collapsible-body">
        <div className="collapsible-inner">{children}</div>
      </div>
      <span className="collapsible-title">{title}</span>
      <button
        type="button"
        className="collapsible-toggle"
        title={toggleLabel}
        aria-label={toggleLabel}
        aria-expanded={!collapsed}
        onClick={onToggle}
      />
    </div>
  );
}
