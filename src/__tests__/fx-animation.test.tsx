import { act, fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BorderBeam, ClickSpark, Magnet, Marquee, Reveal } from "../fx/index.js";
import { pointer, reduce, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

describe("Reveal", () => {
  it("waits for the element to be on screen", () => {
    let report: (entries: { isIntersecting: boolean }[]) => void = () => undefined;
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: typeof report) {
          report = callback;
        }
        observe = vi.fn();
        disconnect = disconnect;
      },
    );
    const { container, unmount } = render(<Reveal>x</Reveal>);
    act(() => report([{ isIntersecting: false }]));
    expect(container.firstChild).not.toHaveClass("fx-in");
    act(() => report([{ isIntersecting: true }]));
    expect(container.firstChild).toHaveClass("fx-in", "fx-from-below");
    expect(disconnect).toHaveBeenCalled();
    unmount();
  });
});

describe("Marquee and BorderBeam", () => {
  it("sets variants and custom properties", () => {
    const { container } = render(
      <>
        <BorderBeam duration={2} width={3}>
          c
        </BorderBeam>
        <Marquee>
          <i>e</i>
        </Marquee>
        <Marquee reverse pauseOnHover={false} duration={5}>
          <b>d</b>
        </Marquee>
      </>,
    );
    expect(container.querySelector(".fx-beam")).toHaveStyle({ "--fx-duration": "2s", "--fx-width": "3px" });
    expect(container.querySelector(".fx-reverse")).not.toHaveClass("fx-pausable");
    expect(container.querySelector(".fx-marquee")).toHaveClass("fx-pausable");
    expect(container.querySelectorAll("b")).toHaveLength(2);
    expect(container.querySelectorAll("[aria-hidden='true'] b")).toHaveLength(1);
  });
});

describe("pointer effects", () => {
  it("pulls towards a mouse only", () => {
    const { container } = render(<Magnet strength={1}>x</Magnet>);
    const outer = container.firstChild as HTMLElement;
    const inner = outer.firstChild as HTMLElement;
    pointer(outer, "pointermove", { x: 4, y: 2, kind: "touch" });
    expect(inner.style.translate).toBe("");
    pointer(outer, "pointermove", { x: 4, y: 2 });
    expect(inner.style.translate).toBe("4px 2px");
    pointer(outer, "pointerout");
    expect(inner.style.translate).toBe("");
    reduce(true);
    pointer(outer, "pointermove", { x: 4, y: 2 });
    expect(inner.style.translate).toBe("");
  });

  it("sparks on press and cleans up", () => {
    const { container } = render(<ClickSpark count={4}>x</ClickSpark>);
    const area = container.firstChild as HTMLElement;
    pointer(area, "pointerdown", { x: 3, y: 4 });
    pointer(area, "pointerdown");
    expect(container.querySelectorAll(".fx-burst")).toHaveLength(2);
    expect(container.querySelectorAll(".fx-burst i")).toHaveLength(8);
    fireEvent(container.querySelector(".fx-burst")!, new Event("webkitAnimationEnd", { bubbles: true }));
    expect(container.querySelectorAll(".fx-burst")).toHaveLength(1);
    reduce(true);
    pointer(area, "pointerdown");
    expect(container.querySelectorAll(".fx-burst")).toHaveLength(1);
  });
});
