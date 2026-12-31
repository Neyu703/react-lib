import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  BorderBeam,
  ClickSpark,
  CountUp,
  Dock,
  Magnet,
  Marquee,
  Reveal,
  ScrambleText,
  ShimmerText,
  SpotlightCard,
  TextReveal,
  TypeText,
} from "../fx/index.js";

const reduce = (value: boolean): void => {
  document.documentElement.dataset.motion = value ? "off" : "on";
};

const visible = (container: HTMLElement): string => container.querySelector("[aria-hidden='true']")!.textContent!;

const pointer = (element: Element, type: string, init: { x?: number; y?: number; kind?: string } = {}): void => {
  const event = new MouseEvent(type, { bubbles: true, clientX: init.x ?? 0, clientY: init.y ?? 0 });
  Object.defineProperty(event, "pointerType", { value: init.kind ?? "mouse" });
  fireEvent(element, event);
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "performance"] });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete document.documentElement.dataset.motion;
});

const tick = (ms: number): void => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

describe("entrances", () => {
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

  it("splits text into words or characters and keeps the sentence readable", () => {
    const { container, rerender } = render(<TextReveal text="ab cd" stagger={10} className="extra" />);
    expect(container.querySelector(".fx-sr")).toHaveTextContent("ab cd");
    expect(container.querySelectorAll(".fx-part")).toHaveLength(2);
    expect(container.firstChild).toHaveClass("fx-in", "extra");
    rerender(<TextReveal text=" ab" by="char" variant="blur" />);
    expect(container.querySelectorAll(".fx-part")).toHaveLength(2);
  });
});

describe("CountUp", () => {
  it("counts to the value and on from there", () => {
    const { container, rerender } = render(<CountUp value={100} duration={100} />);
    expect(visible(container)).toBe("0");
    tick(200);
    expect(visible(container)).toBe("100");
    rerender(<CountUp value={200} duration={100} format={(n) => `${Math.round(n)} €`} />);
    tick(48);
    expect(parseInt(visible(container), 10)).toBeGreaterThan(100);
    tick(200);
    expect(visible(container)).toBe("200 €");
  });

  it.each([
    [true, 900],
    [false, 0],
  ])("jumps with reduced motion %s or duration %s", (still, duration) => {
    reduce(still);
    const { container } = render(<CountUp value={7} duration={duration} />);
    tick(20);
    expect(visible(container)).toBe("7");
  });
});

describe("TypeText", () => {
  it("types, holds, erases and takes the next phrase", () => {
    const { container } = render(<TypeText phrases={["ab", "c"]} speed={10} hold={50} />);
    const seen: string[] = [];
    for (let step = 0; step < 30; step += 1) {
      seen.push(visible(container));
      tick(step % 2 ? 50 : 10);
    }
    expect(seen).toEqual(expect.arrayContaining(["", "a", "ab", "c"]));
  });

  it("types a single phrase once and copes with none", () => {
    const { container, rerender } = render(<TypeText phrases={["a"]} speed={10} caret={false} />);
    tick(10);
    tick(10_000);
    expect(visible(container)).toBe("a");
    rerender(<TypeText phrases={[]} />);
    expect(visible(container)).toBe("");
  });

  it("shows the whole phrase with reduced motion", () => {
    reduce(true);
    const { container } = render(<TypeText phrases={["hello"]} />);
    expect(visible(container)).toBe("hello");
    expect(container.querySelector(".fx-caret")).toBeNull();
  });
});

describe("ScrambleText", () => {
  it("settles into the text and replays on hover", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const { container } = render(<ScrambleText text="ab cd" glyphs="#" duration={100} replayOnHover />);
    tick(16);
    expect(visible(container)).toBe("## ##");
    tick(200);
    expect(visible(container)).toBe("ab cd");
    fireEvent.pointerEnter(container.firstChild as Element);
    tick(16);
    expect(visible(container)).toBe("## ##");
  });

  it("stands still with reduced motion", () => {
    reduce(true);
    const { container } = render(<ScrambleText text="ab" />);
    fireEvent.pointerEnter(container.firstChild as Element);
    expect(visible(container)).toBe("ab");
  });
});

describe("decoration", () => {
  it("sets variants and custom properties", () => {
    const { container } = render(
      <>
        <ShimmerText variant="glow">a</ShimmerText>
        <ShimmerText>b</ShimmerText>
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
    expect(container.querySelector(".fx-glow")).toHaveTextContent("a");
    expect(container.querySelector(".fx-shine")).toHaveTextContent("b");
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

  it("lights and tilts a card", () => {
    render(<SpotlightCard tilt={10}>card</SpotlightCard>);
    const card = screen.getByText("card");
    pointer(card, "pointermove", { x: 1, y: 1 });
    expect(card.style.getPropertyValue("--fx-x")).toBe("1px");
    expect(card.style.getPropertyValue("--fx-tilt-x")).toBe("-5deg");
    pointer(card, "pointerout");
    expect(card.style.getPropertyValue("--fx-tilt-x")).toBe("");
    pointer(card, "pointermove", { kind: "touch" });
    reduce(true);
    pointer(card, "pointermove");
    expect(card.style.getPropertyValue("--fx-tilt-y")).toBe("");
  });

  it("measures a card with a size and stays flat without tilt", () => {
    render(<SpotlightCard>flat</SpotlightCard>);
    const flat = screen.getByText("flat");
    pointer(flat, "pointermove", { x: 1 });
    expect(flat.style.getPropertyValue("--fx-tilt-x")).toBe("");
  });

  it("tilts by the size of the card", () => {
    render(<SpotlightCard tilt={10}>sized</SpotlightCard>);
    const card = screen.getByText("sized");
    card.getBoundingClientRect = () => new DOMRect(0, 0, 100, 50);
    pointer(card, "pointermove", { x: 100, y: 50 });
    expect(card.style.getPropertyValue("--fx-tilt-x")).toBe("-5deg");
    expect(card.style.getPropertyValue("--fx-tilt-y")).toBe("5deg");
  });

  it("grows dock items near the mouse and selects them", () => {
    const onSelect = vi.fn();
    render(
      <Dock
        label="Main"
        zoom={2}
        items={[
          { id: "a", label: "Home", icon: "h", active: true, onSelect },
          { id: "b", label: "Mail", icon: "m", onSelect },
        ]}
      />,
    );
    const home = screen.getByRole("button", { name: "Home" });
    const bar = screen.getByRole("navigation", { name: "Main" });
    expect(home).toHaveAttribute("aria-current", "page");
    fireEvent.click(home);
    expect(onSelect).toHaveBeenCalledOnce();
    pointer(bar, "pointermove", { x: 0 });
    expect(home.style.getPropertyValue("--fx-zoom")).toBe("2");
    pointer(bar, "pointerout");
    expect(home.style.getPropertyValue("--fx-zoom")).toBe("1");
    pointer(bar, "pointermove", { kind: "touch" });
    reduce(true);
    pointer(bar, "pointermove");
    expect(home.style.getPropertyValue("--fx-zoom")).toBe("1");
  });
});
