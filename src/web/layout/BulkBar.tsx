import type { BulkBarContract } from "../../shared/contracts.js";
import { CLEAR_SELECTION, countPicked } from "../../shared/defaults.js";

export type BulkBarProps = BulkBarContract & { className?: string };

/** The bar for actions on several rows. It appears once something is picked and announces the count. */
export function BulkBar({
  count,
  onClear,
  children,
  countText = countPicked,
  clearLabel = CLEAR_SELECTION,
  className,
}: BulkBarProps) {
  return (
    <div className={["bulk-bar", className ?? ""].filter(Boolean).join(" ")} data-empty={count === 0 || undefined}>
      {/* stays in the page while empty, so the first count is announced */}
      <span className="bulk-bar-count" role="status">
        {count > 0 ? countText(count) : ""}
      </span>
      {count > 0 ? (
        <>
          {children}
          <button type="button" className="bulk-bar-clear" onClick={onClear}>
            {clearLabel}
          </button>
        </>
      ) : null}
    </div>
  );
}
