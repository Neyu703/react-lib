import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { RulerDial } from "../web/inputs/RulerDial.js";

const onChange = vi.fn<(value: number) => void>();

function Held({ start = 50, ...props }: { start?: number; disabled?: boolean; min?: number; max?: number; step?: number }) {
  const [value, setValue] = useState(start);
  return (
    <RulerDial
      label="Gewicht"
      value={value}
      onChange={(next) => {
        onChange(next);
        setValue(next);
      }}
      {...props}
    />
  );
}

const dial = (): HTMLElement => screen.getByRole("slider", { name: "Gewicht" });
const now = (): number => Number(dial().getAttribute("aria-valuenow"));
const needle = (): string => dial().querySelector<HTMLElement>(".ruler-dial-needle")!.style.rotate;
const wait = (ms: number): void => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};
const pointer = (type: "pointerDown" | "pointerMove" | "pointerUp" | "pointerCancel", x: number, button = 0): void => {
  fireEvent[type](dial(), { clientX: x, button, pointerId: 1 });
};
/** Drags from 0 by `dx` px within 10 ms. */
const swipe = (dx: number): void => {
  pointer("pointerDown", 0);
  wait(10);
  pointer("pointerMove", dx);
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "Date"] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  onChange.mockReset();
  document.documentElement.removeAttribute("style");
});

describe("RulerDial", () => {
  it("is a slider with its range and labelled long ticks", () => {
    render(<Held />);
    expect(dial()).toHaveAttribute("aria-valuemin", "0");
    expect(dial()).toHaveAttribute("aria-valuemax", "100");
    expect(dial()).toHaveAttribute("tabindex", "0");
    expect(dial().querySelectorAll("[data-major]")).toHaveLength(5);
  });

  it.each([
    ["ArrowRight", 51],
    ["ArrowUp", 51],
    ["ArrowLeft", 49],
    ["ArrowDown", 49],
    ["PageUp", 60],
    ["PageDown", 40],
    ["Home", 0],
    ["End", 100],
  ])("%s sets %i", (key, expected) => {
    render(<Held />);
    expect(fireEvent.keyDown(dial(), { key })).toBe(false);
    expect(now()).toBe(expected);
    expect(onChange).toHaveBeenLastCalledWith(expected);
  });

  it("leaves other keys alone and stops at the ends", () => {
    render(<Held start={100} />);
    expect(fireEvent.keyDown(dial(), { key: "a" })).toBe(true);
    fireEvent.keyDown(dial(), { key: "ArrowRight" });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("counts in decimal steps without float noise", () => {
    render(<Held start={0.2} min={0} max={1} step={0.1} />);
    fireEvent.keyDown(dial(), { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith(0.3);
  });

  it("follows the pointer, leans, coasts on and locks into a number", () => {
    render(<Held />);
    swipe(-24);
    expect(now()).toBe(52);
    expect(Number.parseFloat(needle())).toBeLessThan(0);
    pointer("pointerUp", -24);
    wait(50);
    const early = now();
    expect(early).toBeGreaterThan(52);
    wait(5000);
    expect(now()).toBeGreaterThan(early);
    expect(needle()).toBe("0deg");
    expect(onChange).toHaveBeenLastCalledWith(now());
  });

  it("keeps its speed over two moves in the same moment", () => {
    render(<Held />);
    swipe(-24);
    pointer("pointerMove", -36);
    pointer("pointerUp", -36);
    wait(5000);
    expect(now()).toBeGreaterThan(53);
  });

  it("does not coast after a rest, and the needle stands up", () => {
    render(<Held />);
    swipe(36);
    wait(200);
    expect(needle()).toBe("0deg");
    pointer("pointerUp", 36);
    wait(2000);
    expect(now()).toBe(47);
  });

  it("stops coasting when grabbed again", () => {
    render(<Held />);
    swipe(-60);
    pointer("pointerUp", -60);
    wait(50);
    pointer("pointerDown", 0);
    const held = now();
    wait(2000);
    expect(now()).toBe(held);
  });

  it("settles when the browser takes the gesture over", () => {
    render(<Held />);
    pointer("pointerDown", 0);
    pointer("pointerCancel", 0);
    wait(100);
    expect(now()).toBe(50);
    pointer("pointerCancel", 0);
  });

  it("glides to a clicked number", () => {
    render(<Held />);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, width: 200 } as DOMRect);
    pointer("pointerDown", 160);
    pointer("pointerMove", 162);
    pointer("pointerUp", 160);
    wait(1000);
    expect(now()).toBe(55);
  });

  it("ignores moves without a press and other buttons", () => {
    render(<Held />);
    pointer("pointerMove", 100);
    pointer("pointerUp", 100);
    pointer("pointerDown", 0, 2);
    pointer("pointerMove", 100);
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each(["reduced motion", "motion switched off"])("does not coast, glide or lean with %s", (why) => {
    if (why === "reduced motion")
      vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    else document.documentElement.style.setProperty("--motion", "0s");
    render(<Held />);
    swipe(-24);
    expect(needle()).toBe("0deg");
    pointer("pointerUp", -24);
    expect(now()).toBe(52);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, width: 200 } as DOMRect);
    pointer("pointerDown", 136);
    pointer("pointerUp", 136);
    expect(now()).toBe(55);
  });

  it("steps with sideways scrolling and leaves the vertical one to the page", () => {
    render(<Held />);
    const wheel = (init: WheelEventInit): boolean => fireEvent.wheel(dial(), init);
    expect(wheel({ deltaY: 100 })).toBe(true);
    expect(wheel({ deltaX: 100 })).toBe(false);
    expect(now()).toBe(51);
    wheel({ deltaY: -100, shiftKey: true });
    expect(now()).toBe(50);
    wheel({ deltaX: 15 });
    wheel({ deltaX: 15 });
    expect(now()).toBe(50);
    wheel({ deltaX: 15 });
    expect(now()).toBe(51);
    expect(wheel({ deltaY: 0, shiftKey: true })).toBe(true);
  });

  it("does nothing while disabled", () => {
    render(<Held disabled />);
    expect(dial()).toHaveAttribute("aria-disabled", "true");
    expect(dial()).toHaveAttribute("tabindex", "-1");
    fireEvent.keyDown(dial(), { key: "ArrowRight" });
    swipe(-100);
    fireEvent.wheel(dial(), { deltaX: 100 });
    expect(onChange).not.toHaveBeenCalled();
  });
});
