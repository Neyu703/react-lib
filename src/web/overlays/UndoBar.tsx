import { Button } from "../buttons/Button.js";
import type { UndoBarContract } from "../../shared/contracts.js";
import { UNDO } from "../../shared/defaults.js";

/** Says what was just removed and brings it back, in place of a question beforehand. It has no timer: the app takes it away. */
export function UndoBar({ children, onUndo, undoLabel = UNDO, className }: UndoBarContract & { className?: string }) {
  return (
    <div className={["undo-bar", className].filter(Boolean).join(" ")} role="status">
      <span>{children}</span>
      <Button variant="plain" onClick={() => onUndo()}>
        {undoLabel}
      </Button>
    </div>
  );
}
