import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeEventSource } from "../testing/eventSource.js";
import { reportWindowClosed, useServerLifeline } from "../web/hooks/useServerLifeline.js";

beforeEach(() => {
  FakeEventSource.reset();
  vi.stubGlobal("EventSource", FakeEventSource);
  vi.useFakeTimers();
  vi.spyOn(window, "close").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("useServerLifeline, polling", () => {
  it("calls onLost after the given failures and closes the window after closeDelayMs", async () => {
    const ping = vi.fn().mockRejectedValue(new Error("down"));
    const onLost = vi.fn();
    renderHook(() => useServerLifeline({ ping, failures: 2, closeDelayMs: 500, intervalMs: 1000, onLost }));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(onLost).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(onLost).toHaveBeenCalledTimes(1);
    expect(window.close).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(window.close).toHaveBeenCalledTimes(1);
  });

  it("calls onLost only once while the program stays gone", async () => {
    const ping = vi.fn().mockRejectedValue(new Error("down"));
    const onLost = vi.fn();
    renderHook(() => useServerLifeline({ ping, failures: 1, closeDelayMs: 10_000, intervalMs: 1000, onLost }));
    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(onLost).toHaveBeenCalledTimes(1);
  });

  it("calls onBack and cancels the close when the program answers again", async () => {
    const ping = vi
      .fn()
      .mockRejectedValueOnce(new Error("down"))
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValue(undefined);
    const onBack = vi.fn();
    renderHook(() => useServerLifeline({ ping, failures: 2, closeDelayMs: 5000, intervalMs: 1000, onBack }));
    await act(() => vi.advanceTimersByTimeAsync(2000));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(onBack).toHaveBeenCalledTimes(1);
    await act(() => vi.advanceTimersByTimeAsync(10_000));
    expect(window.close).not.toHaveBeenCalled();
  });

  it("polls every 2 seconds by default and stops after unmount", async () => {
    const ping = vi.fn().mockResolvedValue(undefined);
    const { unmount } = renderHook(() => useServerLifeline({ ping, failures: 2, closeDelayMs: 500 }));
    await act(() => vi.advanceTimersByTimeAsync(2000));
    expect(ping).toHaveBeenCalledTimes(1);
    unmount();
    await act(() => vi.advanceTimersByTimeAsync(10_000));
    expect(ping).toHaveBeenCalledTimes(1);
  });

  it("never closes the window without closeDelayMs", async () => {
    const ping = vi.fn().mockRejectedValue(new Error("down"));
    const onLost = vi.fn();
    renderHook(() => useServerLifeline({ ping, failures: 1, intervalMs: 1000, onLost }));
    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(onLost).toHaveBeenCalledTimes(1);
    expect(window.close).not.toHaveBeenCalled();
  });

  it("cancels a pending close on unmount", async () => {
    const ping = vi.fn().mockRejectedValue(new Error("down"));
    const { unmount } = renderHook(() => useServerLifeline({ ping, failures: 1, closeDelayMs: 500, intervalMs: 1000 }));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    unmount();
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(window.close).not.toHaveBeenCalled();
  });
});

describe("useServerLifeline, event stream", () => {
  it("starts a health check on a stream error and reports the loss and the return", async () => {
    const ping = vi.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValue(undefined);
    const onLost = vi.fn();
    const onBack = vi.fn();
    renderHook(() => useServerLifeline({ url: "/api/events", ping, failures: 1, closeDelayMs: 100, onLost, onBack }));
    const stream = FakeEventSource.instances[0]!;
    expect(stream).toBeDefined();
    await act(async () => {
      stream.fail();
    });
    expect(onLost).toHaveBeenCalledTimes(1);
    await act(async () => {
      stream.open();
    });
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("works without the optional handlers and closes the stream on unmount", async () => {
    const ping = vi.fn().mockRejectedValue(new Error("down"));
    const { unmount } = renderHook(() => useServerLifeline({ url: "/api/events", ping, failures: 2, closeDelayMs: 100 }));
    const stream = FakeEventSource.instances[0]!;
    await act(async () => {
      stream.fail();
    });
    await act(async () => {
      stream.fail();
    });
    await act(async () => {
      stream.open();
    });
    const closeSpy = vi.spyOn(stream, "close");
    unmount();
    expect(closeSpy).toHaveBeenCalledTimes(1);
  });

  it("keeps a reconnect without a loss quiet", async () => {
    const ping = vi.fn().mockResolvedValue(undefined);
    const onBack = vi.fn();
    renderHook(() => useServerLifeline({ url: "/api/events", ping, failures: 2, closeDelayMs: 100, onBack }));
    const stream = FakeEventSource.instances[0]!;
    await act(async () => {
      stream.open();
    });
    expect(onBack).not.toHaveBeenCalled();
  });

  it("cancels a pending close when the stream is closed", async () => {
    const ping = vi.fn().mockRejectedValue(new Error("down"));
    const { unmount } = renderHook(() => useServerLifeline({ url: "/api/events", ping, failures: 1, closeDelayMs: 100 }));
    const stream = FakeEventSource.instances[0]!;
    await act(async () => {
      stream.fail();
    });
    unmount();
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(window.close).not.toHaveBeenCalled();
  });
});

describe("reportWindowClosed", () => {
  it("sends the beacon and passes on the browser's answer", () => {
    const sendBeacon = vi.fn().mockReturnValueOnce(true).mockReturnValueOnce(false);
    vi.stubGlobal("navigator", { sendBeacon });
    expect(reportWindowClosed("/api/window-closed")).toBe(true);
    expect(reportWindowClosed("/api/window-closed")).toBe(false);
    expect(sendBeacon).toHaveBeenCalledWith("/api/window-closed");
  });
});
