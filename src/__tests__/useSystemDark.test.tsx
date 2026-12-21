import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useSystemDark } from "../index.js";

let dark = false;
let listeners: (() => void)[] = [];

function stubMatchMedia(): void {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      get matches() {
        return dark;
      },
      addEventListener: (_type: string, listener: () => void) =>
        listeners.push(listener),
      removeEventListener: (_type: string, listener: () => void) => {
        listeners = listeners.filter((entry) => entry !== listener);
      },
    })),
  );
}

afterEach(() => {
  dark = false;
  listeners = [];
  vi.unstubAllGlobals();
});

describe("useSystemDark", () => {
  it("follows the system setting", () => {
    stubMatchMedia();
    const { result } = renderHook(() => useSystemDark());
    expect(result.current).toBe(false);
    dark = true;
    act(() => listeners.forEach((listener) => listener()));
    expect(result.current).toBe(true);
  });

  it("unsubscribes on unmount", () => {
    stubMatchMedia();
    const { unmount } = renderHook(() => useSystemDark());
    expect(listeners).toHaveLength(1);
    unmount();
    expect(listeners).toHaveLength(0);
  });
});
