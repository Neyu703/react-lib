import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CountUp, ScrambleText, ShimmerText, ShuffleText, TextReveal, TypeText } from "../fx/index.js";
import { reduce, tick, useFakeFrames, visible } from "./fxHelpers.js";

useFakeFrames();

describe("TextReveal", () => {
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

describe("ShimmerText", () => {
  it("sets the variant", () => {
    const { container } = render(
      <>
        <ShimmerText variant="glow">a</ShimmerText>
        <ShimmerText>b</ShimmerText>
      </>,
    );
    expect(container.querySelector(".fx-glow")).toHaveTextContent("a");
    expect(container.querySelector(".fx-shine")).toHaveTextContent("b");
  });
});

describe("ShuffleText", () => {
  it("slides letters into their windows and again on hover", () => {
    const { container } = render(<ShuffleText text="a b" turns={2} replayOnHover />);
    const root = container.firstChild as HTMLElement;
    expect(root).toHaveClass("fx-in");
    expect(root.querySelectorAll(".fx-shuffle-window")).toHaveLength(3);
    const strip = (): Element => root.querySelector(".fx-shuffle-window > span + span")!;
    expect(strip().children).toHaveLength(3);
    const first = strip();
    fireEvent.pointerEnter(root);
    expect(strip()).not.toBe(first);
  });

  it("stays put on hover unless asked", () => {
    const { container } = render(<ShuffleText text="a" />);
    const strip = container.querySelector(".fx-shuffle-window > span + span");
    fireEvent.pointerEnter(container.firstChild as Element);
    expect(container.querySelector(".fx-shuffle-window > span + span")).toBe(strip);
  });
});
