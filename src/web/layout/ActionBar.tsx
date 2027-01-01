import type { ActionBarContract } from "../../shared/contracts.js";

/** Equal-width actions, icon above text. */
export function ActionBar({ label, actions, disabled = false, className }: ActionBarContract & { className?: string }) {
  return (
    <div className={["action-bar", className].filter(Boolean).join(" ")} role="group" aria-label={label}>
      {actions.map((action) => (
        <button key={action.id} type="button" className="action-bar-action" disabled={disabled || action.disabled === true} onClick={() => action.onClick()}>
          <span className="action-bar-icon" aria-hidden="true">
            {action.icon}
          </span>
          <span className="action-bar-text">{action.label}</span>
        </button>
      ))}
    </div>
  );
}
