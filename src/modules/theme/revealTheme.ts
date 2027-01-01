import { flushSync } from "react-dom";
import { motionMs } from "../../web/hooks/useFlip.js";

/** Runs `change` so that the new look spreads in a circle from `origin`. Without View Transitions, with motion off
 *  or reduced, `change` just runs. */
export function revealTheme(origin: Element, change: () => void): void {
  if (typeof document.startViewTransition !== "function" || motionMs() === 0) {
    change();
    return;
  }
  const box = origin.getBoundingClientRect();
  const root = document.documentElement;
  root.style.setProperty("--theme-reveal-x", `${box.left + box.width / 2}px`);
  root.style.setProperty("--theme-reveal-y", `${box.top + box.height / 2}px`);
  root.setAttribute("data-theme-reveal", "");
  const transition = document.startViewTransition(() => flushSync(change));
  const done = (): void => root.removeAttribute("data-theme-reveal");
  void transition.finished.then(done, done);
}
