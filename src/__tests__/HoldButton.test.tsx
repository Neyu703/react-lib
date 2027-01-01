import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HOLD_ARMED_MS, HoldButton } from "../web/buttons/HoldButton.js";

const main = () => screen.getByRole("button", { name: "Löschen" });
const confirm = () => screen.queryByRole("button", { name: "Bestätigen" });
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
const setup = (disabled = false) => {
  const onConfirm = vi.fn();
  render(<HoldButton onConfirm={onConfirm} disabled={disabled} className="x">Löschen</HoldButton>);
  return onConfirm;
};

describe("HoldButton", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("acts after the full hold, and the click that follows does not arm", () => {
    const onConfirm = setup();
    fireEvent.pointerDown(main(), { button: 0 });
    expect(main()).toHaveAttribute("data-holding");
    wait(1200);
    fireEvent.pointerUp(main());
    fireEvent.click(main());
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(confirm()).toBeNull();
  });

  it("cancels on release, leave, cancel and blur and ignores the secondary button", () => {
    const onConfirm = setup();
    for (const end of [fireEvent.pointerUp, fireEvent.pointerLeave, fireEvent.pointerCancel, fireEvent.blur]) {
      fireEvent.pointerDown(main(), { button: 0 });
      end(main());
    }
    fireEvent.pointerDown(main(), { button: 2 });
    fireEvent.contextMenu(main());
    wait(5000);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("offers a separate confirm button after a click, which disarms by time, Escape or leaving", () => {
    const onConfirm = setup();
    fireEvent.click(main());
    fireEvent.click(confirm()!);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(confirm()).toBeNull();
    fireEvent.click(main());
    wait(HOLD_ARMED_MS);
    expect(confirm()).toBeNull();
    fireEvent.click(main());
    fireEvent.keyDown(main(), { key: "Escape" });
    expect(confirm()).toBeNull();
    fireEvent.keyDown(main(), { key: "Escape" });
    fireEvent.click(main());
    fireEvent.blur(main(), { relatedTarget: confirm() });
    expect(confirm()).not.toBeNull();
    fireEvent.blur(main(), { relatedTarget: document.body });
    expect(confirm()).toBeNull();
  });

  it("can be held or tapped by keyboard", () => {
    const onConfirm = setup();
    fireEvent.keyDown(main(), { key: "a" });
    fireEvent.keyUp(main(), { key: "a" });
    fireEvent.keyDown(main(), { key: " " });
    fireEvent.keyDown(main(), { key: " ", repeat: true });
    wait(1200);
    fireEvent.keyUp(main(), { key: " " });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(confirm()).toBeNull();
    fireEvent.keyDown(main(), { key: "Enter" });
    fireEvent.keyUp(main(), { key: "Enter" });
    expect(confirm()).not.toBeNull();
  });

  it("works without a class of its own", () => {
    render(<HoldButton onConfirm={vi.fn()}>Löschen</HoldButton>);
    expect(main().parentElement!.className).toBe("hold");
  });

  it("does nothing while disabled", () => {
    const onConfirm = setup(true);
    fireEvent.pointerDown(main(), { button: 0 });
    fireEvent.keyDown(main(), { key: "Enter" });
    wait(5000);
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
