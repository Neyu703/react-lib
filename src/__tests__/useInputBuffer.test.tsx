import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useInputBuffer } from "../shared/useInputBuffer.js";

describe("useInputBuffer", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const setup = () => {
    const run = vi.fn();
    const hook = renderHook(({ blocked }) => useInputBuffer(run, blocked, { windowMs: 100 }), { initialProps: { blocked: false } });
    return { run, hook };
  };

  it("runs at once when free and replays only the latest input after a block", () => {
    const { run, hook } = setup();
    hook.result.current("now");
    expect(run).toHaveBeenLastCalledWith("now");
    hook.rerender({ blocked: true });
    hook.result.current("first");
    hook.result.current("second");
    expect(run).toHaveBeenCalledTimes(1);
    hook.rerender({ blocked: false });
    expect(run).toHaveBeenCalledTimes(2);
    expect(run).toHaveBeenLastCalledWith("second");
  });

  it("drops an input that waited too long, and does nothing without one", () => {
    const { run, hook } = setup();
    hook.rerender({ blocked: true });
    hook.result.current("stale");
    vi.advanceTimersByTime(200);
    hook.rerender({ blocked: false });
    hook.rerender({ blocked: true });
    hook.rerender({ blocked: false });
    expect(run).not.toHaveBeenCalled();
  });

  it("has a default window", () => {
    const run = vi.fn();
    const hook = renderHook(({ blocked }) => useInputBuffer(run, blocked), { initialProps: { blocked: true } });
    hook.result.current();
    hook.rerender({ blocked: false });
    expect(run).toHaveBeenCalled();
  });
});
