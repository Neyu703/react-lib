import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BannerStack,
  dismissBanner,
  dismissToast,
  feedbackModule,
  Notice,
  showBanner,
  showToast,
  ToastStack,
} from "../../../modules/feedback/index.js";
import { autoHideDuration, NoticeStack } from "../../../modules/feedback/NoticeStack.js";
import { Modal } from "../../../modules/dialogs/index.js";
import { createTestStore, libState, renderWithLibStore } from "../../../testing/index.js";

afterEach(() => {
  vi.useRealTimers();
});

describe("feedback slice", () => {
  it("module exposes the slice under its key and the three components", () => {
    expect(feedbackModule.reducerKey).toBe("feedback");
    expect(Object.keys(feedbackModule.components)).toEqual(["Notice", "BannerStack", "ToastStack"]);
  });

  it("adds banners and toasts with increasing ids and removes them by id", () => {
    const store = createTestStore();
    store.dispatch(showBanner({ kind: "info", text: "erste" }));
    store.dispatch(showToast({ kind: "ok", text: "zweite", autoHideMs: 500 }));
    store.dispatch(showBanner({ kind: "error", text: "dritte" }));
    const { feedback } = libState(store);
    expect(feedback.nextId).toBe(4);
    expect(feedback.banners).toEqual([
      { id: 1, kind: "info", text: "erste" },
      { id: 3, kind: "error", text: "dritte" },
    ]);
    expect(feedback.toasts).toEqual([{ id: 2, kind: "ok", text: "zweite", autoHideMs: 500 }]);

    store.dispatch(dismissBanner(1));
    store.dispatch(dismissToast(2));
    store.dispatch(dismissToast(99));
    expect(libState(store).feedback.banners.map((banner) => banner.id)).toEqual([3]);
    expect(libState(store).feedback.toasts).toEqual([]);
  });
});

describe("Notice", () => {
  it("announces error and warning as alert and the other tones as status", () => {
    const { rerender } = renderWithLibStore(<Notice tone="error">Fehler</Notice>);
    expect(screen.getByRole("alert")).toHaveClass("notice", "notice-error");
    rerender(<Notice tone="warning">Achtung</Notice>);
    expect(screen.getByRole("alert")).toHaveClass("notice-warning");
    rerender(<Notice tone="info">Hinweis</Notice>);
    expect(screen.getByRole("status")).toHaveClass("notice-info");
    rerender(<Notice tone="ok" className="extra">Fertig</Notice>);
    expect(screen.getByRole("status")).toHaveClass("notice-ok", "extra");
  });

  it("calls the action and the dismiss handler when their buttons are pressed", () => {
    const onClick = vi.fn();
    const onDismiss = vi.fn();
    renderWithLibStore(
      <Notice tone="warning" action={{ label: "Erneut", onClick }} onDismiss={onDismiss}>
        Verbindung unterbrochen
      </Notice>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Erneut" }));
    fireEvent.click(screen.getByRole("button", { name: "Schließen" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("shows no buttons without action or dismiss handler", () => {
    renderWithLibStore(<Notice tone="info">nur Text</Notice>);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("BannerStack and ToastStack", () => {
  it("render nothing while empty", () => {
    const { container } = renderWithLibStore(<BannerStack />);
    expect(container.firstChild).toBeNull();
  });

  it("show the banners and the toasts from the store and dismiss them on close", () => {
    const store = createTestStore();
    store.dispatch(showBanner({ kind: "warning", text: "Dienstplan offline" }));
    store.dispatch(showToast({ kind: "ok", text: "Gespeichert" }));
    renderWithLibStore(
      <>
        <BannerStack />
        <ToastStack />
      </>,
      store,
    );
    expect(screen.getByText("Dienstplan offline")).toBeInTheDocument();
    expect(screen.getByText("Gespeichert")).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Schließen" })[0]!);
    expect(libState(store).feedback.banners).toEqual([]);
    expect(libState(store).feedback.toasts).toHaveLength(1);
  });
});

describe("auto-hide", () => {
  it("removes a message after autoHideMs", () => {
    vi.useFakeTimers();
    const store = createTestStore();
    store.dispatch(showToast({ kind: "info", text: "kurz", autoHideMs: 1000 }));
    renderWithLibStore(<ToastStack />, store);
    act(() => {
      vi.advanceTimersByTime(999);
    });
    expect(screen.getByText("kurz")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(libState(store).feedback.toasts).toEqual([]);
  });

  it("keeps a message without autoHideMs until it is dismissed", () => {
    vi.useFakeTimers();
    const store = createTestStore();
    store.dispatch(showBanner({ kind: "error", text: "bleibt" }));
    renderWithLibStore(<BannerStack />, store);
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(libState(store).feedback.banners).toHaveLength(1);
  });

  it("cancels the timer when the message leaves before it fires", () => {
    vi.useFakeTimers();
    const store = createTestStore();
    store.dispatch(showToast({ kind: "info", text: "weg", autoHideMs: 1000 }));
    const { unmount } = renderWithLibStore(<ToastStack />, store);
    unmount();
    const dispatchSpy = vi.spyOn(store, "dispatch");
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(dispatchSpy).not.toHaveBeenCalled();
  });

  it("does not restart the timer when the parent re-renders", () => {
    vi.useFakeTimers();
    const store = createTestStore();
    store.dispatch(showToast({ kind: "info", text: "bleibt bis zum Ende", autoHideMs: 1000 }));
    const { rerender } = renderWithLibStore(<NoticeStack items={libState(store).feedback.toasts} dismissAction={dismissToast} />, store);
    act(() => {
      vi.advanceTimersByTime(600);
    });
    rerender(<NoticeStack items={libState(store).feedback.toasts} dismissAction={dismissToast} />);
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(libState(store).feedback.toasts).toEqual([]);
  });
});

describe("toast rules", () => {
  const advance = (ms: number): void => {
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  };
  const show = (...messages: Parameters<typeof showToast>[0][]) => {
    vi.useFakeTimers();
    const store = createTestStore();
    messages.forEach((message) => store.dispatch(showToast(message)));
    renderWithLibStore(<ToastStack />, store);
    return store;
  };
  const stack = (): HTMLElement => document.querySelector(".notice-toasts") as HTMLElement;

  it("derives the reading time from the text, within 4 and 10 seconds", () => {
    expect(autoHideDuration("kurz")).toBe(4_000);
    expect(autoHideDuration("x".repeat(100))).toBe(6_000);
    expect(autoHideDuration("x".repeat(500))).toBe(10_000);
    const store = show({ kind: "ok", text: "x".repeat(100), autoHideMs: "auto" });
    advance(5_999);
    expect(libState(store).feedback.toasts).toHaveLength(1);
    advance(1);
    expect(libState(store).feedback.toasts).toEqual([]);
  });

  it("keeps errors and warnings even with autoHideMs", () => {
    const store = show(
      { kind: "error", text: "Fehler", autoHideMs: 1000 },
      { kind: "warning", text: "Achtung", autoHideMs: "auto" },
    );
    advance(60_000);
    expect(libState(store).feedback.toasts).toHaveLength(2);
  });

  it("pauses while hovered and continues with the remaining time", () => {
    const store = show({ kind: "ok", text: "Gespeichert", autoHideMs: 1000 });
    advance(600);
    fireEvent.mouseEnter(stack());
    advance(5_000);
    expect(libState(store).feedback.toasts).toHaveLength(1);
    fireEvent.mouseLeave(stack());
    advance(399);
    expect(libState(store).feedback.toasts).toHaveLength(1);
    advance(1);
    expect(libState(store).feedback.toasts).toEqual([]);
  });

  it("pauses while the focus is inside the stack", () => {
    const store = show({ kind: "error", text: "Fehler" }, { kind: "ok", text: "Gespeichert", autoHideMs: 1000 });
    const close = screen.getByRole("button", { name: "Schließen" });
    fireEvent.focus(close);
    advance(5_000);
    expect(libState(store).feedback.toasts).toHaveLength(2);
    fireEvent.blur(close);
    advance(1000);
    expect(libState(store).feedback.toasts).toHaveLength(1);
  });

  it("resumes the others after a focused toast is closed", () => {
    const store = show({ kind: "error", text: "Fehler" }, { kind: "ok", text: "Gespeichert", autoHideMs: 1000 });
    const close = screen.getAllByRole("button", { name: "Schließen" })[0]!;
    fireEvent.focus(close);
    fireEvent.click(close);
    advance(1000);
    expect(libState(store).feedback.toasts).toEqual([]);
  });

  it("does not stay paused after the stack was emptied under the pointer", () => {
    const store = show({ kind: "error", text: "erste" });
    fireEvent.mouseEnter(stack());
    fireEvent.click(screen.getByRole("button", { name: "Schließen" }));
    act(() => {
      store.dispatch(showToast({ kind: "ok", text: "zweite", autoHideMs: 1000 }));
    });
    advance(1000);
    expect(libState(store).feedback.toasts).toEqual([]);
  });

  it("counts a repeat instead of stacking it and restarts the timer", () => {
    const saved = { kind: "ok", text: "Gespeichert", autoHideMs: 1000 } as const;
    const store = show(saved);
    advance(800);
    act(() => {
      store.dispatch(showToast(saved));
      store.dispatch(showToast(saved));
    });
    expect(screen.getByText("×3")).toBeInTheDocument();
    expect(libState(store).feedback.toasts).toEqual([{ ...saved, id: 1, count: 3 }]);
    advance(999);
    expect(libState(store).feedback.toasts).toHaveLength(1);
    advance(1);
    expect(libState(store).feedback.toasts).toEqual([]);
  });

  it("shows three toasts and brings a waiting one back instead of dropping it", () => {
    const store = show(
      { kind: "error", text: "Fehler" },
      { kind: "ok", text: "b" },
      { kind: "ok", text: "c" },
      { kind: "ok", text: "d" },
    );
    expect(screen.queryByText("Fehler")).toBeNull();
    expect(screen.getAllByRole("status")).toHaveLength(3);
    act(() => {
      store.dispatch(dismissToast(4));
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Fehler");
  });
});

describe("countdown line", () => {
  const animate = vi.fn((_frames: Keyframe[], _options: KeyframeAnimationOptions) => ({ cancel }));
  const cancel = vi.fn();
  const line = (): HTMLElement | null => document.querySelector(".notice-timer");
  const advance = (ms: number): void => {
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  };

  beforeEach(() => {
    vi.useFakeTimers();
    animate.mockClear();
    cancel.mockClear();
    Element.prototype.animate = animate as unknown as Element["animate"];
  });
  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, "animate");
  });

  it("replaces the close button of a toast that closes itself", () => {
    const store = createTestStore();
    store.dispatch(showToast({ kind: "ok", text: "Gespeichert", autoHideMs: 1000 }));
    renderWithLibStore(<ToastStack />, store);
    expect(screen.queryByRole("button")).toBeNull();
    expect(line()).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("status")).toHaveClass("notice-timed");
  });

  it.each(["error", "warning", "info"] as const)("gives a staying %s toast the close button and no line", (kind) => {
    const store = createTestStore();
    store.dispatch(showToast({ kind, text: "bleibt" }));
    renderWithLibStore(<ToastStack />, store);
    expect(screen.getByRole("button", { name: "Schließen" })).toBeInTheDocument();
    expect(line()).toBeNull();
  });

  const RISE = [
    { opacity: 0, transform: "translateY(8px)" },
    { opacity: 1, transform: "none" },
  ];

  it("lets a new toast fade and rise in, a banner not", () => {
    document.documentElement.style.setProperty("--motion", "0.2s");
    const store = createTestStore();
    store.dispatch(showToast({ kind: "info", text: "bleibt" }));
    store.dispatch(showBanner({ kind: "info", text: "Banner" }));
    renderWithLibStore(
      <>
        <ToastStack />
        <BannerStack />
      </>,
      store,
    );
    expect(animate.mock.calls).toEqual([[RISE, { duration: 200, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }]]);
    document.documentElement.style.removeProperty("--motion");
  });

  it("shows a toast at once without motion and without Web Animations", () => {
    const store = createTestStore();
    store.dispatch(showToast({ kind: "info", text: "ohne Bewegung" }));
    renderWithLibStore(<ToastStack />, store);
    expect(animate).not.toHaveBeenCalled();
    Reflect.deleteProperty(Element.prototype, "animate");
    document.documentElement.style.setProperty("--motion", "0.2s");
    act(() => {
      store.dispatch(showToast({ kind: "info", text: "alte Webview" }));
    });
    expect(screen.getByText("alte Webview")).toBeInTheDocument();
    document.documentElement.style.removeProperty("--motion");
  });

  it("leaves banners with a time as they were", () => {
    const store = createTestStore();
    store.dispatch(showBanner({ kind: "info", text: "Banner", autoHideMs: 1000 }));
    renderWithLibStore(<BannerStack />, store);
    expect(screen.getByRole("button", { name: "Schließen" })).toBeInTheDocument();
    expect(line()).toBeNull();
  });

  it("stops where the timer pauses, continues from there and starts again on a repeat", () => {
    const saved = { kind: "ok", text: "Gespeichert", autoHideMs: 1000 } as const;
    const store = createTestStore();
    store.dispatch(showToast(saved));
    renderWithLibStore(<ToastStack />, store);
    expect(animate).toHaveBeenLastCalledWith([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], {
      duration: 1000,
      fill: "forwards",
    });
    advance(600);
    fireEvent.mouseMove(document.querySelector(".notice-toasts") as HTMLElement);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(line()!.style.transform).toBe("scaleX(0.4)");
    expect(animate).toHaveBeenCalledTimes(1);
    fireEvent.mouseLeave(document.querySelector(".notice-toasts") as HTMLElement);
    expect(animate).toHaveBeenLastCalledWith([{ transform: "scaleX(0.4)" }, { transform: "scaleX(0)" }], {
      duration: 400,
      fill: "forwards",
    });
    act(() => {
      store.dispatch(showToast(saved));
    });
    expect(animate.mock.lastCall![1]).toEqual({ duration: 1000, fill: "forwards" });
  });
});

describe("toasts and dialogs", () => {
  const showPopover = vi.fn();
  const matches = Element.prototype.matches;
  const host = (): HTMLElement | null => document.querySelector(".notice-host");
  // The observer of the host reports in a microtask.
  const change = (action: () => void): Promise<void> =>
    act(async () => {
      action();
    });
  const dialog = (): HTMLDialogElement => {
    const element = document.createElement("dialog");
    document.body.append(element);
    return element;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    showPopover.mockClear();
    HTMLElement.prototype.showPopover = showPopover;
    vi.spyOn(Element.prototype, "matches").mockImplementation(function (this: Element, selector: string) {
      return selector === ":modal" ? (this as HTMLElement).dataset.modal === "true" : matches.call(this, selector);
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    Reflect.deleteProperty(HTMLElement.prototype, "showPopover");
    document.querySelectorAll("body > dialog").forEach((element) => element.remove());
  });

  const start = () => {
    const store = createTestStore();
    const view = renderWithLibStore(<ToastStack />, store);
    const toast = () => change(() => void store.dispatch(showToast({ kind: "ok", text: "Gespeichert", autoHideMs: 1000 })));
    return { store, view, toast };
  };

  it("is a popover in the body only while there are toasts", async () => {
    const { store, toast } = start();
    expect(host()).toBeNull();
    await toast();
    expect(host()!.parentElement).toBe(document.body);
    expect(host()).toHaveAttribute("popover", "manual");
    expect(showPopover).toHaveBeenCalledTimes(1);
    await change(() => void store.dispatch(dismissToast(1)));
    expect(host()).toBeNull();
  });

  it("follows the topmost modal dialog in the order of opening and keeps the remaining time", async () => {
    const first = dialog();
    const second = dialog();
    const floating = dialog();
    const { store, toast } = start();
    await change(() => second.showModal());
    await toast();
    expect(host()!.parentElement).toBe(second);
    await change(() => vi.advanceTimersByTime(600));
    await change(() => first.showModal());
    expect(host()!.parentElement).toBe(first);
    await change(() => floating.show());
    expect(host()!.parentElement).toBe(first);
    await change(() => first.close());
    expect(host()!.parentElement).toBe(second);
    await change(() => second.close());
    expect(host()!.parentElement).toBe(document.body);
    await change(() => vi.advanceTimersByTime(400));
    expect(libState(store).feedback.toasts).toEqual([]);
  });

  it("is shown anew when its dialog is reopened and survives a removed dialog", async () => {
    const element = dialog();
    const { toast } = start();
    await change(() => element.showModal());
    await toast();
    showPopover.mockClear();
    await change(() => {
      element.close();
      element.showModal();
    });
    expect(showPopover).toHaveBeenCalledTimes(1);
    await change(() => element.remove());
    expect(host()!.parentElement).toBe(document.body);
  });

  it("forgets the pause when it is moved away from under the pointer", async () => {
    const element = dialog();
    const { store, toast } = start();
    await toast();
    fireEvent.mouseEnter(document.querySelector(".notice-toasts") as HTMLElement);
    await change(() => element.showModal());
    await change(() => vi.advanceTimersByTime(1000));
    expect(libState(store).feedback.toasts).toEqual([]);
  });

  it("goes into a lib Modal and leaves the page with the stack", async () => {
    const store = createTestStore();
    store.dispatch(showToast({ kind: "error", text: "Fehler" }));
    const view = renderWithLibStore(
      <>
        <ToastStack />
        <Modal id="probe" windowTitle="Probe" open exempt onClose={() => undefined}>
          Inhalt
        </Modal>
      </>,
      store,
    );
    await change(() => undefined);
    expect(host()!.closest("dialog")).toHaveAttribute("id", "probe");
    view.unmount();
    expect(host()).toBeNull();
  });
});
