import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { ConfirmWave } from "../fx/index.js";
import { pointer, reduce, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

function Order({ start = false }: { start?: boolean }) {
  const [done, setDone] = useState(start);
  return (
    <>
      <button type="button" onClick={() => setDone(!done)}>
        outside
      </button>
      <ConfirmWave done={done} color="red" after={<button type="button" onClick={() => setDone(false)}>back</button>}>
        <button type="button" onClick={() => setDone(true)}>
          buy
        </button>
      </ConfirmWave>
    </>
  );
}

const parts = (container: HTMLElement) => {
  const root = container.querySelector<HTMLElement>(".fx-flood")!;
  const layers = [...root.querySelectorAll<HTMLElement>(".fx-flood-layer")];
  return { root, layers, at: () => Number(root.style.getPropertyValue("--fx-flood")) };
};

const rect = (left: number, top: number, width: number, height: number): DOMRect => ({ left, top, width, height }) as DOMRect;

describe("ConfirmWave", () => {
  it("floods from the pointer to the next state and moves the focus along", () => {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(rect(0, 0, 200, 100));
    const { container } = render(<Order />);
    const { root, layers, at } = parts(container);
    expect(at()).toBe(0);
    expect(layers[1]).toHaveAttribute("inert");

    const buy = screen.getByText("buy");
    buy.focus();
    pointer(buy, "pointerdown", { x: 50, y: 20 });
    fireEvent.click(buy);
    expect(root).toHaveAttribute("data-running");
    expect(root.style.getPropertyValue("--fx-x")).toBe("50px");
    expect(root.style.getPropertyValue("--fx-reach")).toBe(`${Math.hypot(150, 80)}px`);
    expect(document.activeElement).toBe(layers[1]);
    expect(layers[0]).toHaveAttribute("inert");
    tick(300);
    expect(at()).toBeGreaterThan(0);
    expect(at()).toBeLessThan(1);
    expect(Number(container.querySelector("feDisplacementMap")!.getAttribute("scale"))).toBeGreaterThan(0);
    tick(1000);
    expect(at()).toBe(1);
    expect(root).not.toHaveAttribute("data-running");
  });

  it("runs back when interrupted and starts at the focused control without a pointer", () => {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      return this.tagName === "BUTTON" ? rect(10, 20, 40, 20) : rect(0, 0, 200, 100);
    });
    const { container } = render(<Order />);
    const { root, at } = parts(container);
    const buy = screen.getByText("buy");
    buy.focus();
    fireEvent.click(buy);
    expect(root.style.getPropertyValue("--fx-x")).toBe("30px");
    tick(200);
    const half = at();
    fireEvent.click(screen.getByText("outside"));
    tick(100);
    expect(at()).toBeLessThan(half);
    tick(1000);
    expect(at()).toBe(0);
    // focus outside: the wave starts in the middle
    screen.getByText("outside").focus();
    fireEvent.click(screen.getByText("outside"));
    expect(root.style.getPropertyValue("--fx-x")).toBe("100px");
    expect(document.activeElement).toBe(screen.getByText("outside"));
  });

  it("jumps with reduced motion and starts finished when done", () => {
    reduce(true);
    const { container } = render(<Order start />);
    const { root, at } = parts(container);
    expect(at()).toBe(1);
    fireEvent.click(screen.getByText("back"));
    expect(at()).toBe(0);
    expect(root).not.toHaveAttribute("data-running");
  });
});
