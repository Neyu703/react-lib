/** Free space a floating dialog keeps to every edge of the window: it never touches or leaves it. */
export const WINDOW_MARGIN = 16;

/** The most a dialog may take of one window side: all of it but the margin at both ends. */
const roomOf = (side: number): number => Math.max(0, side - 2 * WINDOW_MARGIN);

export function moveTo(dialog: HTMLDialogElement, left: number, top: number): void {
  const rect = dialog.getBoundingClientRect();
  const x = Math.min(
    Math.max(left, WINDOW_MARGIN),
    Math.max(WINDOW_MARGIN, window.innerWidth - rect.width - WINDOW_MARGIN),
  );
  const y = Math.min(
    Math.max(top, WINDOW_MARGIN),
    Math.max(WINDOW_MARGIN, window.innerHeight - rect.height - WINDOW_MARGIN),
  );
  dialog.style.left = `${x}px`;
  dialog.style.top = `${y}px`;
  dialog.style.maxWidth = `${Math.max(0, window.innerWidth - x - WINDOW_MARGIN)}px`;
  dialog.style.maxHeight = `${Math.max(0, window.innerHeight - y - WINDOW_MARGIN)}px`;
}

const clampFraction = (value: number): number =>
  Math.round(Math.min(Math.max(value, 0), 1) * 10000) / 10000;

/** Takes the dialog's current place as the wanted one, relative to the free space inside the margins. */
export function remember(dialog: HTMLDialogElement): void {
  const rect = dialog.getBoundingClientRect();
  const freeWidth = roomOf(window.innerWidth) - rect.width;
  const freeHeight = roomOf(window.innerHeight) - rect.height;
  dialog.dataset.wantedX = String(
    freeWidth > 1 ? clampFraction((rect.left - WINDOW_MARGIN) / freeWidth) : 0.5,
  );
  dialog.dataset.wantedY = String(
    freeHeight > 1 ? clampFraction((rect.top - WINDOW_MARGIN) / freeHeight) : 0.5,
  );
}

export const wanted = (dialog: HTMLDialogElement): { x: number; y: number } => ({
  x: Number(dialog.dataset.wantedX),
  y: Number(dialog.dataset.wantedY),
});

/**
 * Puts the dialog where the wanted fractions say, for the current window size. A size remembered from a larger
 * window (or set by the user's resizing) is cut to the window minus the margins, so the dialog always fits inside.
 */
export function place(dialog: HTMLDialogElement): void {
  dialog.style.maxWidth = `${roomOf(window.innerWidth)}px`;
  dialog.style.maxHeight = `${roomOf(window.innerHeight)}px`;
  const rect = dialog.getBoundingClientRect();
  const target = wanted(dialog);
  moveTo(
    dialog,
    WINDOW_MARGIN + target.x * Math.max(0, roomOf(window.innerWidth) - rect.width),
    WINDOW_MARGIN + target.y * Math.max(0, roomOf(window.innerHeight) - rect.height),
  );
}

/** Versetzt einen neuen Dialog, damit die Titelzeilen der bereits offenen Dialoge erreichbar bleiben. */
export function placeAlongsideDialogs(dialog: HTMLDialogElement): void {
  const bounds = dialog.getBoundingClientRect();
  const neighbors = Array.from(document.querySelectorAll<HTMLDialogElement>("dialog.floating[open]"))
    .filter((other) => other !== dialog && other.style.zIndex)
    .map((other) => other.getBoundingClientRect())
    .filter((other) => other.left < bounds.right && other.right > bounds.left);
  if (!neighbors.length) return;

  const step = 36;
  const top = Math.max(bounds.top, ...neighbors.map((other) => other.top + step));
  if (top === bounds.top) return;

  const freeHeight = window.innerHeight - bounds.height - WINDOW_MARGIN;
  const left = top > freeHeight
    ? Math.max(bounds.left, ...neighbors.map((other) => other.left + step))
    : bounds.left;
  moveTo(dialog, left, top > freeHeight ? bounds.top : top);
  remember(dialog);
}
