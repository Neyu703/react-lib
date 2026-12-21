import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { readStored, useStoredState, writeStored } from "../index.js";

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("readStored / writeStored", () => {
  it("round-trips a JSON value", () => {
    writeStored("k", { a: 1 });
    expect(readStored("k", null)).toEqual({ a: 1 });
  });

  it("returns the fallback for a missing key", () => {
    expect(readStored("missing", 7)).toBe(7);
  });

  it("returns the fallback for unreadable JSON", () => {
    localStorage.setItem("k", "{broken");
    expect(readStored("k", "fallback")).toBe("fallback");
  });

  it("does not throw when the storage is blocked", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => writeStored("k", 1)).not.toThrow();
  });
});

describe("useStoredState", () => {
  it("starts with the stored value", () => {
    writeStored("k", "saved");
    const { result } = renderHook(() => useStoredState("k", "default"));
    expect(result.current[0]).toBe("saved");
  });

  it("starts with the fallback and stores each change", () => {
    const { result } = renderHook(() => useStoredState("k", "default"));
    expect(result.current[0]).toBe("default");
    act(() => result.current[1]("next"));
    expect(result.current[0]).toBe("next");
    expect(readStored("k", "")).toBe("next");
  });
});
