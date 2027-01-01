import { afterEach, describe, expect, it, vi } from "vitest";
import { morphDialog } from "../web/overlays/morphDialog.js";

const root = document.documentElement;
const named = (element: HTMLElement) => element.style.getPropertyValue("view-transition-name");

const setup = (finished: Promise<void> = Promise.resolve()) => {
  const seen: string[] = [];
  const start = vi.fn((update: () => void) => {
    update();
    return { finished } as unknown as ViewTransition;
  });
  document.startViewTransition = start as unknown as typeof document.startViewTransition;
  root.style.setProperty("--motion", "0.2s");
  const trigger = document.body.appendChild(document.createElement("button"));
  const dialog = document.body.appendChild(document.createElement("dialog"));
  const run = (update: () => void) =>
    morphDialog(trigger, () => {
      update();
      seen.push(named(trigger));
    });
  return { trigger, dialog, start, run, seen };
};

describe("morphDialog", () => {
  afterEach(() => {
    Reflect.deleteProperty(document, "startViewTransition");
    root.removeAttribute("style");
    document.body.replaceChildren();
  });

  it("just updates without View Transitions or with motion off", () => {
    const update = vi.fn();
    morphDialog(document.body, update);
    const { start, run } = setup();
    root.style.setProperty("--motion", "0s");
    run(update);
    expect(update).toHaveBeenCalledTimes(2);
    expect(start).not.toHaveBeenCalled();
  });

  it("hands the name to the dialog on opening and back to the trigger on closing", async () => {
    const { trigger, dialog, run, seen } = setup();
    run(() => dialog.setAttribute("open", ""));
    expect(seen).toEqual(["dialog-morph"]);
    expect(named(dialog)).toBe("dialog-morph");
    expect(named(trigger)).toBe("");
    await Promise.resolve();
    expect(named(dialog)).toBe("");
    expect(root).not.toHaveAttribute("data-dialog-morph");
    run(() => dialog.removeAttribute("open"));
    expect(named(trigger)).toBe("dialog-morph");
    await Promise.resolve();
    expect(named(trigger)).toBe("");
  });

  it("copes with no new dialog, a dialog that stays open and a skipped transition", async () => {
    const skipped = Promise.reject(new Error("skipped"));
    const { trigger, dialog, run } = setup(skipped);
    run(() => undefined);
    expect(named(trigger)).toBe("");
    await Promise.resolve();
    await Promise.resolve();
    run(() => dialog.setAttribute("open", ""));
    // the dialog stays open: nothing travels back to the trigger
    run(() => undefined);
    expect(named(trigger)).toBe("");
    await Promise.resolve();
    run(() => undefined);
    expect(named(trigger)).toBe("");
    // closed by other means, then opened again from the same trigger
    dialog.removeAttribute("open");
    run(() => dialog.setAttribute("open", ""));
    expect(named(dialog)).toBe("dialog-morph");
    await skipped.catch(() => undefined);
    expect(root).not.toHaveAttribute("data-dialog-morph");
  });
});
