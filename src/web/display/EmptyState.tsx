import type { EmptyStateContract } from "../../shared/contracts.js";

export type EmptyStateProps = EmptyStateContract & { className?: string };

/** Fills a list, table or page that has nothing to show yet, and offers the next step. */
export function EmptyState({ title, children, icon, action, level = 3, className }: EmptyStateProps) {
  const Title = `h${level}` as const;
  return (
    <div className={["empty-state", className ?? ""].filter(Boolean).join(" ")}>
      {icon ? (
        <span className="empty-state-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <Title className="empty-state-title">{title}</Title>
      {children ? <div className="empty-state-text">{children}</div> : null}
      {action ? <div className="empty-state-action">{action}</div> : null}
    </div>
  );
}
