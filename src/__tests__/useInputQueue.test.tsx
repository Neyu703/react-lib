import { act, renderHook } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { useInputQueue } from "../shared/useInputQueue.js";

const setup = (run: (name: string) => void, max?: number) =>
  renderHook(() => {
    const [blocked, setBlocked] = useState(false);
    const api = useInputQueue(
      (name: string) => {
        run(name);
        setBlocked(true);
      },
      blocked,
      max === undefined ? {} : { max },
    );
    return { ...api, free: () => setBlocked(false) };
  });

describe("useInputQueue", () => {
  it("runs at once when free, then one queued input per free phase, in order", () => {
    const run = vi.fn();
    const hook = setup(run);
    act(() => hook.result.current.push("a"));
    act(() => hook.result.current.push("b"));
    act(() => hook.result.current.push("c"));
    expect(run.mock.calls).toEqual([["a"]]);
    expect(hook.result.current.queue.map((item) => item.args[0])).toEqual(["b", "c"]);
    act(() => hook.result.current.free());
    expect(run.mock.calls).toEqual([["a"], ["b"]]);
    act(() => hook.result.current.free());
    expect(run.mock.calls).toEqual([["a"], ["b"], ["c"]]);
    expect(hook.result.current.queue).toEqual([]);
  });

  it("drops inputs beyond the limit", () => {
    const hook = setup(vi.fn(), 1);
    act(() => hook.result.current.push("a"));
    act(() => hook.result.current.push("b"));
    act(() => hook.result.current.push("c"));
    expect(hook.result.current.queue).toHaveLength(1);
  });
});
