import { Button } from "../../Button.js";
import type { NoticeProps } from "./types.js";

/** One message with a tone. `error` and `warning` use `role="alert"`, the others `role="status"`. `action` adds a button, `onDismiss` a close button. */
export function Notice({ tone, children, action, onDismiss, className, ref }: NoticeProps) {
  const role = tone === "error" || tone === "warning" ? "alert" : "status";
  return (
    <div ref={ref} role={role} className={["notice", `notice-${tone}`, className ?? ""].filter(Boolean).join(" ")}>
      <span className="notice-text">{children}</span>
      {action && (
        <Button size="small" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
      {onDismiss && (
        <button type="button" className="notice-dismiss" aria-label="Schließen" onClick={onDismiss}>
          ×
        </button>
      )}
    </div>
  );
}
