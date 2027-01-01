import { flushSync } from "react-dom";
import { motionMs } from "../hooks/useFlip.js";

const NAME = "dialog-morph";
/** The dialog each trigger opened, so that closing can travel back to it. */
const opened = new WeakMap<HTMLElement, HTMLDialogElement>();

const openDialogs = (): HTMLDialogElement[] => [...document.querySelectorAll<HTMLDialogElement>("dialog[open]")];
const name = (element: HTMLElement, value: string): void => element.style.setProperty("view-transition-name", value);

/** Runs `update`, which opens or closes a dialog, so that the dialog grows out of `trigger` and shrinks back into it.
 *  Without View Transitions, with motion off or reduced, `update` just runs. */
export function morphDialog(trigger: HTMLElement, update: () => void): void {
  if (typeof document.startViewTransition !== "function" || motionMs() === 0) {
    update();
    return;
  }
  const known = opened.get(trigger);
  const closing = known?.open ? known : undefined;
  const before = new Set(openDialogs());
  const from = closing ?? trigger;
  name(from, NAME);
  document.documentElement.setAttribute("data-dialog-morph", "");
  const transition = document.startViewTransition(() => {
    flushSync(update);
    name(from, "");
    if (closing) {
      if (!closing.open) name(trigger, NAME);
      return;
    }
    const dialog = openDialogs().find((candidate) => !before.has(candidate));
    if (!dialog) return;
    opened.set(trigger, dialog);
    name(dialog, NAME);
  });
  const done = (): void => {
    name(trigger, "");
    const dialog = opened.get(trigger);
    if (dialog) name(dialog, "");
    document.documentElement.removeAttribute("data-dialog-morph");
  };
  void transition.finished.then(done, done);
}
