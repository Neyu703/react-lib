import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FlipCard, SendButton, SlideConfirm, ToggleBurst, UndoButton } from "../fx/index.js";
import { reduce } from "./fxHelpers.js";

const pointer = (element: Element, type: string, x = 0, y = 0, button = 0): void => {
  fireEvent(element, new MouseEvent(type, { bubbles: true, clientX: x, clientY: y, button }));
};

const flush = async (ms = 0): Promise<void> => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

beforeEach(() => {
  vi.useFakeTimers();
  reduce(false);
  Element.prototype.setPointerCapture = vi.fn();
});
afterEach(() => vi.useRealTimers());

describe("SlideConfirm", () => {
  const setup = (onConfirm = vi.fn(), disabled = false) => {
    const view = render(<SlideConfirm label="Senden" onConfirm={onConfirm} disabled={disabled} />);
    const thumb = screen.getByRole("slider");
    Object.defineProperty(thumb.parentElement!, "clientWidth", { value: 208, configurable: true });
    Object.defineProperty(thumb, "offsetWidth", { value: 100, configurable: true });
    return { ...view, thumb, onConfirm };
  };

  it("confirms only when dragged to the end, then shows done and resets", async () => {
    const { thumb, onConfirm } = setup();
    pointer(thumb, "pointermove", 50);
    pointer(thumb, "pointerup", 50);
    pointer(thumb, "pointercancel");
    pointer(thumb, "pointerdown", 0, 0, 2);
    pointer(thumb, "pointerdown", 0);
    pointer(thumb, "pointermove", 50);
    expect(thumb).toHaveAttribute("aria-valuenow", "50");
    pointer(thumb, "pointerup", 50);
    expect(thumb).toHaveAttribute("aria-valuenow", "0");
    pointer(thumb, "pointerdown", 0);
    pointer(thumb, "pointercancel");
    pointer(thumb, "pointerdown", 0);
    pointer(thumb, "pointerup", 500);
    expect(thumb).toHaveAttribute("aria-busy", "true");
    await flush();
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("Erledigt");
    pointer(thumb, "pointerdown", 0);
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    await flush(1600);
    expect(screen.getByRole("status")).toHaveTextContent("Senden");
  });

  it("works with the keyboard and reports a failure", async () => {
    const { thumb } = setup(vi.fn(() => Promise.reject(new Error("no"))));
    fireEvent.keyDown(thumb, { key: "a" });
    fireEvent.keyDown(thumb, { key: "ArrowUp" });
    fireEvent.keyDown(thumb, { key: "ArrowDown" });
    fireEvent.keyDown(thumb, { key: "ArrowLeft" });
    expect(thumb).toHaveAttribute("aria-valuenow", "0");
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    fireEvent.keyDown(thumb, { key: "Escape" });
    expect(thumb).toHaveAttribute("aria-valuenow", "0");
    fireEvent.keyDown(thumb, { key: "Home" });
    for (let i = 0; i < 5; i++) fireEvent.keyDown(thumb, { key: "ArrowRight" });
    await flush();
    expect(screen.getByRole("status")).toHaveTextContent("Fehlgeschlagen");
  });

  it("ignores a disabled thumb and mirrors the drag right to left", () => {
    const { thumb, onConfirm, unmount } = setup(vi.fn(), true);
    expect(thumb).toHaveAttribute("tabindex", "-1");
    pointer(thumb, "pointerdown", 0);
    fireEvent.keyDown(thumb, { key: "ArrowRight" });
    expect(onConfirm).not.toHaveBeenCalled();
    unmount();
    const other = setup();
    other.thumb.parentElement!.style.direction = "rtl";
    pointer(other.thumb, "pointerdown", 100);
    pointer(other.thumb, "pointermove", 50);
    expect(other.thumb).toHaveAttribute("aria-valuenow", "50");
  });

  it("stays quiet when unmounted while busy", async () => {
    let done = (): void => {};
    const { thumb, unmount } = setup(vi.fn(() => new Promise<void>((resolve) => (done = resolve))));
    for (let i = 0; i < 5; i++) fireEvent.keyDown(thumb, { key: "ArrowRight" });
    await flush();
    unmount();
    done();
    await flush();
  });
});

describe("UndoButton", () => {
  it("commits after the delay unless taken back", async () => {
    const onCommit = vi.fn();
    render(
      <UndoButton onCommit={onCommit} delayMs={2000}>
        Weg damit
      </UndoButton>,
    );
    const button = screen.getByRole("button");
    fireEvent.click(button);
    expect(button).toHaveAttribute("data-armed");
    await flush(1100);
    expect(button).toHaveTextContent("Rückgängig 1");
    fireEvent.click(button);
    await flush(3000);
    expect(onCommit).not.toHaveBeenCalled();
    fireEvent.click(button);
    await flush(2100);
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(button).not.toHaveAttribute("data-armed");
  });
});

describe("SendButton", () => {
  it("sends on a press once until it settled", async () => {
    const onSend = vi.fn();
    render(<SendButton onSend={onSend} />);
    const button = screen.getByRole("button");
    pointer(button, "pointerdown");
    pointer(button, "pointermove", 30);
    pointer(button, "pointerup", 30);
    fireEvent.click(button);
    fireEvent.click(button);
    expect(button).toHaveTextContent("Wird gesendet");
    await flush();
    expect(button).toHaveTextContent("Gesendet");
    expect(onSend).toHaveBeenCalledTimes(1);
    await flush(1600);
    expect(button).toHaveTextContent("Senden");
  });

  it("shows a failed send", async () => {
    render(
      <SendButton
        onSend={() => {
          throw new Error("no");
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button"));
    await flush();
    expect(screen.getByRole("button")).toHaveTextContent("Nicht gesendet");
  });

  it("fires a sling only when pulled far enough", async () => {
    const onSend = vi.fn();
    render(<SendButton variant="sling" onSend={onSend} />);
    const button = screen.getByRole("button");
    pointer(button, "pointerdown", 0, 0, 2);
    pointer(button, "pointerdown");
    pointer(button, "pointermove", 2);
    expect(button).not.toHaveAttribute("data-pulling");
    pointer(button, "pointermove", -20);
    expect(button).toHaveAttribute("data-pulling", "true");
    pointer(button, "pointerup", -20);
    fireEvent.click(button);
    expect(onSend).not.toHaveBeenCalled();
    pointer(button, "pointerdown");
    pointer(button, "pointermove", -200);
    expect(button).toHaveAttribute("data-pulling", "ready");
    pointer(button, "pointercancel");
    expect(button).not.toHaveAttribute("data-pulling");
    pointer(button, "pointerdown");
    pointer(button, "pointermove", -200);
    pointer(button, "pointerup", -200);
    fireEvent.click(button);
    await flush();
    expect(onSend).toHaveBeenCalledTimes(1);
    pointer(button, "pointerdown");
    pointer(button, "pointermove", -200);
    expect(button).not.toHaveAttribute("data-pulling");
  });

  it("presses a sling that was not dragged, also with reduced motion", async () => {
    reduce(true);
    const onSend = vi.fn();
    render(<SendButton variant="sling" onSend={onSend} />);
    const button = screen.getByRole("button");
    pointer(button, "pointerdown");
    pointer(button, "pointerup", 100);
    fireEvent.click(button);
    await flush();
    expect(onSend).toHaveBeenCalledTimes(1);
  });
});

describe("ToggleBurst", () => {
  it("bursts only when switched on", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(<ToggleBurst label="Mag ich" pressed={false} count={4} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Mag ich, 4" }));
    expect(onChange).toHaveBeenLastCalledWith(true);
    rerender(<ToggleBurst label="Mag ich" pressed count={5} onChange={onChange} />);
    expect(container.querySelectorAll("i")).toHaveLength(7);
    fireEvent.click(screen.getByRole("button"));
    expect(onChange).toHaveBeenLastCalledWith(false);
    rerender(<ToggleBurst label="Laut" kind="bell" pressed onChange={onChange} />);
    rerender(<ToggleBurst label="Merken" kind="star" pressed onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Merken" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("FlipCard", () => {
  it("turns by card press or button but not from its content", () => {
    const onFlip = vi.fn();
    const { container } = render(<FlipCard front={<a href="#x">Link</a>} back="Hinten" onFlip={onFlip} />);
    const front = container.querySelector("[data-side='front']")!;
    fireEvent.click(screen.getByText("Link"));
    expect(onFlip).not.toHaveBeenCalled();
    fireEvent.click(front);
    expect(front).toHaveAttribute("inert");
    fireEvent.click(screen.getByRole("button", { name: "Karte umdrehen" }));
    expect(onFlip).toHaveBeenLastCalledWith(false);
  });

  it("can be controlled and leaves a text selection alone", () => {
    const { container } = render(<FlipCard front="Vorn" back="Hinten" flipped />);
    expect(container.firstChild).toHaveAttribute("data-flipped");
    vi.spyOn(window, "getSelection").mockReturnValueOnce({ toString: () => "Vorn" } as Selection);
    fireEvent.click(screen.getByText("Vorn"));
    fireEvent.click(screen.getByRole("button"));
    expect(container.firstChild).toHaveAttribute("data-flipped");
  });
});
