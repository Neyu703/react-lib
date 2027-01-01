import { useEffect, useId, useRef } from "react";

import { CloseIcon } from "../display/icons.js";
import type { SheetContract } from "../../shared/contracts.js";
import { CLOSE } from "../../shared/defaults.js";

/**
 * A modal dialog with title and close button: at the bottom edge on narrow windows, centred on wider ones. Escape and a
 * click beside it close it too. For dialogs that float, move or remember their place use `Modal`.
 */
export function Sheet({ open, onClose, title, closeLabel = CLOSE, tall = false, children, className }: SheetContract & { className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const shown = dialog.current as HTMLDialogElement;
    shown.showModal();
    // Closed before it leaves the page, so the browser gives the focus back to where it was.
    return () => shown.close();
  }, [open]);

  if (!open) return null;
  return (
    <dialog
      ref={dialog}
      className={["sheet-dialog", tall ? "sheet-dialog-tall" : "", className].filter(Boolean).join(" ")}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // The dialog itself is only hit beside its body, on the backdrop.
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="sheet-dialog-body">
        <header>
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="sheet-dialog-close" aria-label={closeLabel} title={closeLabel} onClick={() => onClose()}>
            <CloseIcon />
          </button>
        </header>
        <div className="sheet-dialog-content">{children}</div>
      </div>
    </dialog>
  );
}
