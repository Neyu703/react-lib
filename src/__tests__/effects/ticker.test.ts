import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { animate } from "../../effects/ticker.js";

const motion = (reduced: boolean) =>
  vi.stubGlobal("matchMedia", () => ({ matches: reduced }) as MediaQueryList);

beforeEach(() => {
  vi.useFakeTimers();
  motion(false);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete document.documentElement.dataset.motion;
});

describe("animate", () => {
  it("steps all listeners from one timer and stops it with the last one", () => {
    const first = vi.fn();
    const second = vi.fn();
    const stopFirst = animate(first);
    const stopSecond = animate(second);
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(150);
    expect(first).toHaveBeenCalledTimes(2);
    expect(second.mock.lastCall).toEqual(first.mock.lastCall);
    stopFirst();
    expect(vi.getTimerCount()).toBe(1);
    stopSecond();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("waits while the tab is hidden", () => {
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    const listener = vi.fn();
    const stop = animate(listener);
    vi.advanceTimersByTime(600);
    expect(listener).toHaveBeenCalledTimes(1);
    stop();
  });

  it.each(["system", "app"])("draws once with motion off by the %s", (by) => {
    if (by === "system") motion(true);
    else document.documentElement.dataset.motion = "off";
    const listener = vi.fn();
    animate(listener)();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });
});
