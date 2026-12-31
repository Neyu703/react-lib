import type { ReactNode } from "react";

export type BulkBarProps = {
  /** Number of picked rows; the bar is empty at 0. */
  count: number;
  onClear: () => void;
  /** The actions, usually buttons. */
  children: ReactNode;
  countText?: (count: number) => string;
  clearLabel?: string;
  className?: string;
};

/** The bar for actions on several rows. It appears once something is picked and announces the count. */
export function BulkBar({
  count,
  onClear,
  children,
  countText = (picked) => `${picked} ausgewählt`,
  clearLabel = "Auswahl aufheben",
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
