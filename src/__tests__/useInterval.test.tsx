import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useInterval, useNow } from "../index.js";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(1000);
});
afterEach(() => {
  vi.useRealTimers();
});

describe("useInterval", () => {
  it("calls the callback every delay, not at the start", () => {
    const callback = vi.fn();
    renderHook(() => useInterval(callback, 100));
    expect(callback).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(250));
    expect(callback).toHaveBeenCalledTimes(2);
  });

  it("runs once at the start with immediate", () => {
    const callback = vi.fn();
    renderHook(() => useInterval(callback, 100, true));
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("is paused with null", () => {
    const callback = vi.fn();
    renderHook(() => useInterval(callback, null, true));
    act(() => vi.advanceTimersByTime(500));
    expect(callback).not.toHaveBeenCalled();
  });

  it("uses the newest callback and stops on unmount", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender, unmount } = renderHook(
      ({ callback }) => useInterval(callback, 100),
      {
        initialProps: { callback: first },
      },
    );
    rerender({ callback: second });
    act(() => vi.advanceTimersByTime(100));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    unmount();
    act(() => vi.advanceTimersByTime(300));
    expect(second).toHaveBeenCalledTimes(1);
  });
});

describe("useNow", () => {
  it("ticks while active", () => {
    const { result } = renderHook(() => useNow(true, 100));
    expect(result.current).toBe(1000);
    act(() => vi.advanceTimersByTime(300));
    expect(result.current).toBe(1300);
  });

  it("stands still while inactive", () => {
    const { result } = renderHook(() => useNow(false));
    act(() => vi.advanceTimersByTime(500));
    expect(result.current).toBe(1000);
  });
});
