import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { compareKey, curveAt } from "../shared/useCompareSlider.js";
import { CompareSlider } from "../web/inputs/CompareSlider.js";

const onChange = vi.fn<(value: number) => void>();

function Held({ start = 50, disabled = false }: { start?: number; disabled?: boolean }) {
  const [value, setValue] = useState(start);
  return (
    <CompareSlider
      label="Vergleich"
      className="own"
      value={value}
      disabled={disabled}
      before={<img alt="alt" />}
      after={<img alt="neu" />}
      onChange={(next) => {
        onChange(next);
        setValue(next);
      }}
    />
  );
}

const handle = (): HTMLElement => screen.getByRole("slider", { name: "Vergleich" });
const frame = (): HTMLElement => handle().parentElement!;
const now = (): string | null => handle().getAttribute("aria-valuenow");
const points = (): string => frame().querySelector("polyline")!.getAttribute("points")!;
/** x of the line at the top and in the middle. */
const ends = (): [number, number] => {
  const xs = points().split(" ").map((point) => Number(point.split(",")[0]));
  return [xs[0]!, xs[8]!];
};
const wait = (ms: number): void => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};
const pointer = (type: "pointerDown" | "pointerMove" | "pointerUp" | "pointerCancel", x: number, pointerType = "mouse", button = 0): void => {
  const event = new MouseEvent(type.toLowerCase(), { bubbles: true, cancelable: true, clientX: x, button });
  Object.defineProperties(event, { pointerType: { value: pointerType }, pointerId: { value: 1 } });
  fireEvent(frame(), event);
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "Date"] });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, width: 200 } as DOMRect);
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  onChange.mockReset();
});

describe("CompareSlider", () => {
  it("is a slider over both pictures", () => {
    render(<Held />);
    expect(now()).toBe("50");
    expect(handle()).toHaveAttribute("aria-valuetext", "50 % Vorher");
    expect(handle()).toHaveAttribute("tabindex", "0");
    expect(frame()).toHaveClass("compare", "own");
    expect(screen.getByText("Nachher")).toBeInTheDocument();
    expect(ends()).toEqual([50, 50]);
  });

  it("moves with keys", () => {
    render(<Held />);
    const key = (name: string): void => void fireEvent.keyDown(handle(), { key: name });
    key("ArrowRight");
    expect(now()).toBe("51");
    key("PageDown");
    expect(now()).toBe("41");
    key("End");
    expect(now()).toBe("100");
    key("ArrowUp");
    key("a");
    expect(onChange).toHaveBeenCalledTimes(3);
    key("Home");
    expect(now()).toBe("0");
  });

  it("bends while the ends lag behind, and swings straight again", () => {
    render(<Held />);
    pointer("pointerDown", 180);
    expect(now()).toBe("90");
    expect(frame()).toHaveAttribute("data-dragging", "true");
    expect(handle()).toHaveFocus();
    const [top, middle] = ends();
    expect(middle).toBe(90);
    expect(top).toBe(78); // never further behind than the limit
    pointer("pointerMove", 120);
    wait(100);
    expect(ends()[0]).not.toBe(ends()[1]);
    wait(3000);
    expect(ends()).toEqual([60, 60]);
    pointer("pointerUp", 120);
    expect(frame()).not.toHaveAttribute("data-dragging");
    expect(onChange).toHaveBeenLastCalledWith(60);
  });

  it("leaves a finger that scrolls the page alone, and takes one that goes sideways or taps", () => {
    render(<Held />);
    pointer("pointerDown", 40, "touch");
    pointer("pointerMove", 42, "touch");
    pointer("pointerCancel", 42, "touch");
    expect(onChange).not.toHaveBeenCalled();
    pointer("pointerDown", 40, "touch");
    pointer("pointerMove", 60, "touch");
    expect(now()).toBe("30");
    pointer("pointerUp", 60, "touch");
    pointer("pointerDown", 150, "touch");
    pointer("pointerUp", 150, "touch");
    expect(now()).toBe("75");
  });

  it("ignores moves without a press and other buttons", () => {
    render(<Held />);
    pointer("pointerMove", 10);
    pointer("pointerUp", 10);
    pointer("pointerDown", 10, "mouse", 2);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("has straight lines at once with reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    render(<Held />);
    pointer("pointerDown", 180);
    expect(ends()).toEqual([90, 90]);
  });

  it("stops swinging when motion is switched off, and clears up when it goes", () => {
    const { rerender, unmount } = render(<CompareSlider label="Vergleich" value={20} onChange={onChange} before="a" after="b" />);
    const set = (value: number): void => rerender(<CompareSlider label="Vergleich" value={value} onChange={onChange} before="a" after="b" />);
    set(80);
    wait(32);
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    set(70);
    expect(ends()).toEqual([70, 70]);
    vi.mocked(window.matchMedia).mockReturnValue({ matches: false } as MediaQueryList);
    set(10);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("does nothing while disabled", () => {
    render(<Held disabled />);
    expect(handle()).toHaveAttribute("tabindex", "-1");
    fireEvent.keyDown(handle(), { key: "ArrowRight" });
    pointer("pointerDown", 10);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("does not repeat a value it already has", () => {
    render(<Held start={100} />);
    fireEvent.keyDown(handle(), { key: "End" });
    pointer("pointerDown", 400);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keeps keys and curve within the picture", () => {
    expect(compareKey(0, "ArrowLeft")).toBe(0);
    expect(compareKey(1, "x")).toBeNull();
    expect(curveAt(100, 90, 0)).toBe(90);
    expect(curveAt(100, 110, 0)).toBe(100);
  });
});
