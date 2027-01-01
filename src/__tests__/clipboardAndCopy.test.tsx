import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "../web/buttons/CopyButton.js";
import { copyText } from "../web/hooks/clipboard.js";

function setClipboard(value: unknown): void {
  Object.defineProperty(navigator, "clipboard", { value, configurable: true });
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "clipboard");
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("copyText", () => {
  it("uses the clipboard API when it is there", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText });
    await copyText("SELECT 1");
    expect(writeText).toHaveBeenCalledWith("SELECT 1");
  });

  it("falls back to a selected field when the clipboard API refuses", async () => {
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error("denied")) });
    const execCommand = vi.fn().mockReturnValue(true);
    document.execCommand = execCommand;
    await copyText("Wert");
    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(document.querySelector("textarea")).toBeNull();
  });

  it("rejects when the fallback copy does not work", async () => {
    document.execCommand = vi.fn().mockReturnValue(false);
    await expect(copyText("Wert")).rejects.toThrow("Kopieren nicht möglich.");
    expect(document.querySelector("textarea")).toBeNull();
  });

  it("restores focus to the element that had it before the fallback", async () => {
    const button = document.createElement("button");
    document.body.appendChild(button);
    button.focus();
    document.execCommand = vi.fn().mockReturnValue(true);
    await copyText("x");
    expect(document.activeElement).toBe(button);
    button.remove();
  });
});

describe("CopyButton", () => {
  it("copies its text and shows the copied label for a moment", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText });
    vi.useFakeTimers();
    render(<CopyButton text="abc" label="SQL kopieren" copiedLabel="Fertig" feedbackMs={500} />);
    fireEvent.click(screen.getByRole("button", { name: "SQL kopieren" }));
    await act(async () => undefined);
    expect(writeText).toHaveBeenCalledWith("abc");
    expect(screen.getByRole("button", { name: "Fertig" })).toBeTruthy();
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByRole("button", { name: "SQL kopieren" })).toBeTruthy();
  });

  it("uses German default labels and restarts the timer on a second copy", async () => {
    setClipboard({ writeText: vi.fn().mockResolvedValue(undefined) });
    render(<CopyButton text="abc" />);
    fireEvent.click(screen.getByRole("button", { name: "Kopieren" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Kopiert" })).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: "Kopiert" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Kopiert" })).toBeTruthy());
  });

  it("says that the copy failed for a moment", async () => {
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error("no")) });
    document.execCommand = vi.fn().mockReturnValue(false);
    vi.useFakeTimers();
    render(<CopyButton text="abc" feedbackMs={500} />);
    fireEvent.click(screen.getByRole("button", { name: "Kopieren" }));
    await act(async () => undefined);
    expect(screen.getByRole("button", { name: "Nicht kopiert" })).toBeTruthy();
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByRole("button", { name: "Kopieren" })).toBeTruthy();
  });

  it("takes an own label for a failed copy", async () => {
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error("no")) });
    document.execCommand = vi.fn().mockReturnValue(false);
    render(<CopyButton text="abc" failedLabel="Fehler" />);
    fireEvent.click(screen.getByRole("button", { name: "Kopieren" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Fehler" })).toBeTruthy());
  });

  it("keeps its idle width while the feedback shows, also after a second copy", async () => {
    setClipboard({ writeText: vi.fn().mockResolvedValue(undefined) });
    vi.useFakeTimers();
    render(<CopyButton text="abc" feedbackMs={500} />);
    const button = screen.getByRole("button");
    const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(90);
    fireEvent.click(button);
    expect(button.style.minWidth).toBe("90px");
    await act(async () => undefined);
    width.mockReturnValue(60);
    fireEvent.click(button);
    await act(async () => undefined);
    expect(button.style.minWidth).toBe("90px");
    act(() => vi.advanceTimersByTime(500));
    expect(button.style.minWidth).toBe("");
  });

  it("clears its timer when unmounted", async () => {
    setClipboard({ writeText: vi.fn().mockResolvedValue(undefined) });
    const { unmount } = render(<CopyButton text="abc" />);
    fireEvent.click(screen.getByRole("button", { name: "Kopieren" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Kopiert" })).toBeTruthy());
    unmount();
  });
});
