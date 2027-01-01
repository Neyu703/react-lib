import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Stepper, STEPPER_DELAY_MS, type StepperProps } from "../web/inputs/Stepper.js";

function Harness({ start = 5, onChange, ...props }: Partial<StepperProps> & { start?: number }) {
  const [value, setValue] = useState(start);
  return <Stepper label="Anzahl" {...props} value={value} onChange={(next) => { onChange?.(next); setValue(next); }} />;
}
const value = () => screen.getByRole("spinbutton").textContent;
const plus = () => screen.getByRole("button", { name: "Mehr" });
const minus = () => screen.getByRole("button", { name: "Weniger" });

describe("Stepper", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("counts on press, repeats while held and stops on release, leave, cancel and blur", () => {
    render(<Harness max={100} />);
    fireEvent.pointerDown(plus(), { button: 0 });
    expect(value()).toBe("6");
    act(() => void vi.advanceTimersByTime(STEPPER_DELAY_MS + 400));
    expect(Number(value())).toBeGreaterThan(8);
    fireEvent.pointerUp(plus());
    const stopped = value();
    act(() => void vi.advanceTimersByTime(1000));
    expect(value()).toBe(stopped);
    for (const end of [fireEvent.pointerLeave, fireEvent.pointerCancel, fireEvent.blur]) {
      fireEvent.pointerDown(minus(), { button: 0 });
      const before = value();
      end(minus());
      act(() => void vi.advanceTimersByTime(1000));
      expect(value()).toBe(before);
    }
  });

  it("clamps at the limits and stops repeating there", () => {
    const onChange = vi.fn();
    render(<Harness start={8} max={10} min={0} onChange={onChange} />);
    fireEvent.pointerDown(plus(), { button: 0 });
    act(() => void vi.advanceTimersByTime(3000));
    expect(value()).toBe("10");
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(plus()).toHaveAttribute("aria-disabled", "true");
    fireEvent.pointerDown(plus(), { button: 0 });
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("works by keyboard click and the spinbutton keys", () => {
    render(<Harness min={0} max={50} step={0.1} start={0.2} format={(n) => `${n} h`} />);
    fireEvent.click(plus(), { detail: 0 });
    expect(value()).toBe("0.3 h");
    fireEvent.click(plus(), { detail: 1 });
    expect(value()).toBe("0.3 h");
    const spin = screen.getByRole("spinbutton");
    for (const [key, expected] of [["ArrowUp", "0.4 h"], ["ArrowDown", "0.3 h"], ["PageUp", "1.3 h"], ["PageDown", "0.3 h"], ["End", "50 h"], ["Home", "0 h"]]) {
      fireEvent.keyDown(spin, { key });
      expect(value()).toBe(expected);
    }
    fireEvent.keyDown(spin, { key: "a" });
    expect(value()).toBe("0 h");
  });

  it("ignores Home without a limit, the secondary button and everything while disabled", () => {
    const onChange = vi.fn();
    const { rerender } = render(<Harness onChange={onChange} className="x" id="s" />);
    fireEvent.keyDown(screen.getByRole("spinbutton"), { key: "Home" });
    fireEvent.pointerDown(plus(), { button: 2 });
    fireEvent.contextMenu(plus());
    rerender(<Harness onChange={onChange} disabled />);
    fireEvent.pointerDown(plus(), { button: 0 });
    fireEvent.click(plus(), { detail: 0 });
    fireEvent.keyDown(screen.getByRole("spinbutton"), { key: "ArrowUp" });
    expect(onChange).not.toHaveBeenCalled();
  });
});
