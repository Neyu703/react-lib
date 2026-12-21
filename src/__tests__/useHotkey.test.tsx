import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useHotkey } from "../index.js";

function press(init: KeyboardEventInit): KeyboardEvent {
  const event = new KeyboardEvent("keydown", { cancelable: true, ...init });
  document.dispatchEvent(event);
  return event;
}

describe("useHotkey", () => {
  it("calls the handler for the combo and cancels the browser action", () => {
    const handler = vi.fn();
    renderHook(() => useHotkey("ctrl+k", handler));
    const event = press({ key: "K", ctrlKey: true });
    expect(handler).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it("matches the physical key by event.code", () => {
    const handler = vi.fn();
    renderHook(() => useHotkey("ctrl+Backquote", handler));
    press({ key: "`", code: "Backquote", ctrlKey: true });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("needs exactly the named modifiers", () => {
    const handler = vi.fn();
    renderHook(() => useHotkey("ctrl+k", handler));
    press({ key: "k" });
    press({ key: "k", ctrlKey: true, shiftKey: true });
    press({ key: "k", ctrlKey: true, altKey: true });
    press({ key: "k", ctrlKey: true, metaKey: true });
    press({ key: "j", ctrlKey: true });
    expect(handler).not.toHaveBeenCalled();
  });

  it("accepts a combo with several modifiers", () => {
    const handler = vi.fn();
    renderHook(() => useHotkey("alt+shift+meta+x", handler));
    press({ key: "x", altKey: true, shiftKey: true, metaKey: true });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("uses the newest handler, listens only while enabled and stops on unmount", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender, unmount } = renderHook(
      ({ handler, enabled }) => useHotkey("k", handler, enabled),
      { initialProps: { handler: first, enabled: true } },
    );
    rerender({ handler: second, enabled: true });
    press({ key: "k" });
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    rerender({ handler: second, enabled: false });
    press({ key: "k" });
    expect(second).toHaveBeenCalledTimes(1);
    rerender({ handler: second, enabled: true });
    unmount();
    press({ key: "k" });
    expect(second).toHaveBeenCalledTimes(1);
  });
});
