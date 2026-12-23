import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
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
    const store = show({ kind: "ok", text: "Gespeichert", autoHideMs: 1000 });
    const close = screen.getByRole("button", { name: "Schließen" });
    fireEvent.focus(close);
    advance(5_000);
    expect(libState(store).feedback.toasts).toHaveLength(1);
    fireEvent.blur(close);
    advance(1000);
    expect(libState(store).feedback.toasts).toEqual([]);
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
    const store = show({ kind: "ok", text: "erste", autoHideMs: 1000 });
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
