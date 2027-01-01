import { configureStore } from "@reduxjs/toolkit";
import { act, fireEvent, render, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createAppHooks, createAppStore } from "../core/createAppStore.js";
import { REACT_LIB_STATE_KEY } from "../core/stateKey.js";
import { useInterval } from "../shared/useInterval.js";
import { matchesShortcut, useShortcut } from "../web/hooks/useShortcut.js";
import { useNow } from "../shared/useNow.js";
import { useStickToEnd } from "../web/hooks/useStickToEnd.js";
import { renderHookWithStore } from "../testing/renderWithStore.js";
import { useRef } from "react";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("useInterval", () => {
  it("calls the latest callback every ms and stops on unmount", () => {
    vi.useFakeTimers();
    const first = vi.fn();
    const second = vi.fn();
    const { rerender, unmount } = renderHook(({ callback }) => useInterval(callback, 100), {
      initialProps: { callback: first },
    });
    rerender({ callback: second });
    act(() => vi.advanceTimersByTime(250));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(2);
    unmount();
    act(() => vi.advanceTimersByTime(500));
    expect(second).toHaveBeenCalledTimes(2);
  });

  it("does nothing for null", () => {
    vi.useFakeTimers();
    const callback = vi.fn();
    renderHook(() => useInterval(callback, null));
    act(() => vi.advanceTimersByTime(1000));
    expect(callback).not.toHaveBeenCalled();
  });
});

describe("useNow", () => {
  it("refreshes the time every ms and freezes for null", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1000);
    const { result, rerender } = renderHook(({ ms }: { ms: number | null }) => useNow(ms), {
      initialProps: { ms: 100 },
    });
    expect(result.current).toBe(1000);
    act(() => vi.advanceTimersByTime(100));
    expect(result.current).toBe(1100);
    rerender({ ms: null });
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current).toBe(1100);
  });
});

describe("useStickToEnd", () => {
  function Scroller({ lines, threshold }: { lines: number; threshold?: number }) {
    const ref = useRef<HTMLDivElement>(null);
    useStickToEnd(ref, [lines], threshold);
    return <div ref={ref} data-testid="scroller" />;
  }

  function setGeometry(element: HTMLElement, scrollHeight: number, clientHeight: number, scrollTop: number): void {
    Object.defineProperty(element, "scrollHeight", { value: scrollHeight, configurable: true });
    Object.defineProperty(element, "clientHeight", { value: clientHeight, configurable: true });
    element.scrollTop = scrollTop;
  }

  it("follows the end on new content by default", () => {
    const { rerender, getByTestId } = render(<Scroller lines={1} />);
    const element = getByTestId("scroller");
    setGeometry(element, 1000, 100, 0);
    rerender(<Scroller lines={2} />);
    expect(element.scrollTop).toBe(1000);
  });

  it("stops following when the user scrolls up and resumes at the end", () => {
    const { rerender, getByTestId } = render(<Scroller lines={1} threshold={50} />);
    const element = getByTestId("scroller");
    setGeometry(element, 1000, 100, 0);
    fireEvent.scroll(element);
    rerender(<Scroller lines={2} threshold={50} />);
    expect(element.scrollTop).toBe(0);
    setGeometry(element, 1000, 100, 900);
    fireEvent.scroll(element);
    rerender(<Scroller lines={3} threshold={50} />);
    expect(element.scrollTop).toBe(1000);
  });

  it("does nothing without an element", () => {
    const ref = { current: null };
    renderHook(() => useStickToEnd(ref, [1]));
    expect(ref.current).toBeNull();
  });
});

describe("matchesShortcut", () => {
  const key = (init: KeyboardEventInit): KeyboardEvent => new KeyboardEvent("keydown", init);

  it("matches a plain key with no modifiers only", () => {
    expect(matchesShortcut("Escape", key({ key: "Escape" }))).toBe(true);
    expect(matchesShortcut("Escape", key({ key: "Escape", shiftKey: true }))).toBe(false);
  });

  it("matches the letter case-insensitively with exact modifiers", () => {
    expect(matchesShortcut("Ctrl+Shift+Enter", key({ key: "enter", ctrlKey: true, shiftKey: true }))).toBe(true);
    expect(matchesShortcut("Ctrl+Shift+Enter", key({ key: "Enter", ctrlKey: true }))).toBe(false);
    expect(matchesShortcut("Alt+X", key({ key: "x", altKey: true }))).toBe(true);
    expect(matchesShortcut("Meta+K", key({ key: "k", metaKey: true }))).toBe(true);
  });

  it("treats Mod as Ctrl or Meta", () => {
    expect(matchesShortcut("Mod+S", key({ key: "s", ctrlKey: true }))).toBe(true);
    expect(matchesShortcut("Mod+S", key({ key: "s", metaKey: true }))).toBe(true);
    expect(matchesShortcut("Mod+S", key({ key: "s" }))).toBe(false);
    expect(matchesShortcut("Mod+S", key({ key: "s", ctrlKey: true, altKey: true }))).toBe(false);
  });
});

describe("useShortcut", () => {
  it("runs the latest handler and prevents the default by default", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender, unmount } = renderHook(({ handler }) => useShortcut("Mod+S", handler), {
      initialProps: { handler: first },
    });
    rerender({ handler: second });
    const event = new KeyboardEvent("keydown", { key: "s", ctrlKey: true, cancelable: true });
    document.dispatchEvent(event);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
    unmount();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "s", ctrlKey: true }));
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("leaves the default alone when asked and ignores other keys", () => {
    const handler = vi.fn();
    renderHook(() => useShortcut("Escape", handler, { preventDefault: false }));
    const event = new KeyboardEvent("keydown", { key: "Escape", cancelable: true });
    document.dispatchEvent(event);
    fireEvent.keyDown(document, { key: "a" });
    expect(handler).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(false);
  });
});

describe("createAppStore", () => {
  it("adds the lib state under its key next to the app slices", () => {
    const store = createAppStore({ counter: (state: number = 0) => state });
    expect(Object.keys(store.getState()).sort()).toEqual(["counter", REACT_LIB_STATE_KEY].sort());
    expect(store.getState().counter).toBe(0);
  });

  it("starts from the preloaded app state", () => {
    const store = createAppStore({ counter: (state: number = 0) => state }, { preloadedState: { counter: 7 } });
    expect(store.getState().counter).toBe(7);
  });

  it("works without options", () => {
    expect(createAppStore({}).getState()[REACT_LIB_STATE_KEY]).toBeDefined();
  });
});

describe("createAppHooks", () => {
  it("returns hooks that read the app state and dispatch", () => {
    const store = configureStore({ reducer: { counter: (state: number = 2) => state } });
    const { useAppDispatch, useAppSelector } = createAppHooks<typeof store>();
    const { result } = renderHookWithStore(() => ({ dispatch: useAppDispatch(), value: useAppSelector((state) => state.counter * 10) }), store);
    expect(result.current.value).toBe(20);
    expect(result.current.dispatch).toBe(store.dispatch);
  });
});
