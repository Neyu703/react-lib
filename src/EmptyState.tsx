import type { ReactNode } from "react";

export type EmptyStateProps = {
  /** What is missing, e.g. "Noch keine Einträge". */
  title: string;
  /** Why it is empty or what happens next. */
  children?: ReactNode;
  icon?: ReactNode;
  /** The next step, usually one `Button`. */
  action?: ReactNode;
  /** Level of the title in the page outline. */
  level?: 2 | 3 | 4;
  className?: string;
};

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
