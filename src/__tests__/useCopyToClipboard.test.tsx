import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { copyText, useCopyToClipboard } from "../index.js";

const writeText = vi.fn<(text: string) => Promise<void>>();
const execCommand = vi.fn<(command: string) => boolean>();

beforeEach(() => {
  writeText.mockReset().mockResolvedValue(undefined);
  execCommand.mockReset().mockReturnValue(true);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  document.execCommand = execCommand;
});
afterEach(() => {
  vi.useRealTimers();
  delete (document as { execCommand?: unknown }).execCommand;
});

describe("copyText", () => {
  it("uses the clipboard API", async () => {
    await copyText("hello");
    expect(writeText).toHaveBeenCalledWith("hello");
    expect(execCommand).not.toHaveBeenCalled();
  });

  it("falls back to the selection and gives the focus back", async () => {
    writeText.mockRejectedValue(new Error("no api"));
    const button = document.createElement("button");
    document.body.appendChild(button);
    button.focus();
    await copyText("hello");
    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(document.querySelector(".clipboard-field")).toBeNull();
    expect(document.activeElement).toBe(button);
    button.remove();
  });

  it("falls back without a previously focused element", async () => {
    writeText.mockRejectedValue(new Error("no api"));
    vi.spyOn(document, "activeElement", "get").mockReturnValue(null);
    await copyText("hello");
    expect(execCommand).toHaveBeenCalledWith("copy");
    vi.restoreAllMocks();
  });

  it("rejects when neither way works", async () => {
    writeText.mockRejectedValue(new Error("no api"));
    execCommand.mockReturnValue(false);
    await expect(copyText("hello")).rejects.toThrow("Copying is not possible.");
    expect(document.querySelector(".clipboard-field")).toBeNull();
  });
});

describe("useCopyToClipboard", () => {
  it("is copied for resetMs, then not any more", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCopyToClipboard(1000));
    expect(result.current.copied).toBe(false);
    let ok = false;
    await act(async () => {
      ok = await result.current.copy("text");
    });
    expect(ok).toBe(true);
    expect(result.current.copied).toBe(true);
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.copied).toBe(false);
  });

  it("restarts the timer on a second copy", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCopyToClipboard(1000));
    await act(async () => {
      await result.current.copy("a");
    });
    act(() => vi.advanceTimersByTime(600));
    await act(async () => {
      await result.current.copy("b");
    });
    act(() => vi.advanceTimersByTime(600));
    expect(result.current.copied).toBe(true);
  });

  it("reports a failure", async () => {
    writeText.mockRejectedValue(new Error("no api"));
    execCommand.mockReturnValue(false);
    const { result } = renderHook(() => useCopyToClipboard());
    let ok = true;
    await act(async () => {
      ok = await result.current.copy("text");
    });
    expect(ok).toBe(false);
    expect(result.current.copied).toBe(false);
  });
});
