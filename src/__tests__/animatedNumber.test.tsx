import { act, render, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AnimatedNumber, type AnimatedNumberVariant } from "../index.js";
import { clockText, numberText, wrap } from "../numbers/text.js";
import { useTween } from "../numbers/useTween.js";

const visual = (root: HTMLElement): string => root.querySelector(".number-visual")?.textContent ?? "";
const spoken = (root: HTMLElement): string => root.querySelector(".visually-hidden")?.textContent ?? "";
/** Lets the animation frames of the given time run. */
const pass = (ms: number): void => act(() => void vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
  document.documentElement.style.setProperty("--motion", "0.1s");
});
afterEach(() => {
  vi.useRealTimers();
  document.documentElement.style.removeProperty("--motion");
});

describe("number texts", () => {
  it("writes German numbers unless told otherwise", () => {
    expect(numberText(1234.5)).toBe("1.234,5");
    expect(numberText(1234.5, { locale: "en-GB", format: { maximumFractionDigits: 0 } })).toBe("1,235");
  });

  it("writes minutes and seconds and never below zero", () => {
    expect(clockText(77.9)).toBe("1:17");
    expect(clockText(-4)).toBe("0:00");
  });

  it("wraps negative numbers too", () => {
    expect(wrap(-1, 10)).toBe(9);
  });
});

describe("useTween", () => {
  it("approaches the target and takes over from where it stands", () => {
    const { result, rerender } = renderHook(({ to }) => useTween(to), { initialProps: { to: 0 } });
    rerender({ to: 100 });
    pass(100);
    const midway = result.current;
    expect(midway).toBeGreaterThan(20);
    expect(midway).toBeLessThan(100);
    rerender({ to: 0 });
    pass(16);
    expect(result.current).toBeGreaterThan(midway / 2);
    pass(500);
    expect(result.current).toBe(0);
  });

  it("jumps with the animations switched off and to what is no number", () => {
    const { result, rerender } = renderHook(({ to }) => useTween(to), { initialProps: { to: 0 } });
    rerender({ to: Number.NaN });
    expect(result.current).toBeNaN();
    document.documentElement.style.setProperty("--motion", "0s");
    rerender({ to: 5 });
    expect(result.current).toBe(5);
  });
});

describe("AnimatedNumber", () => {
  const variants: AnimatedNumberVariant[] = [
    "count",
    "big",
    "odometer",
    "flip",
    "slot",
    "roll",
    "scramble",
    "blur",
    "push",
    "pop",
    "retype",
    "stagger",
  ];

  it.each(variants)("%s tells screen readers the final value at once and hides the drawing", (variant) => {
    const { container, rerender } = render(<AnimatedNumber value={999} variant={variant} />);
    rerender(<AnimatedNumber value={1234} variant={variant} />);
    expect(spoken(container)).toBe("1.234");
    expect(container.querySelector(".number-visual")).toHaveAttribute("aria-hidden", "true");
    expect(container.firstElementChild).toHaveClass("animated-number", `animated-number-${variant}`);
  });

  it("rolls by default, takes a class and speaks the caption", () => {
    const { container } = render(<AnimatedNumber value={5} caption="Follower" className="mine" />);
    expect(container.firstElementChild).toHaveClass("animated-number-roll", "mine");
    expect(spoken(container)).toBe("5 Follower");
    expect(container.querySelector(".number-caption")).toHaveTextContent("Follower");
  });

  it("counts through the values between and fills its line", () => {
    const { container, rerender } = render(<AnimatedNumber value={0} variant="count" />);
    const line = (): string => container.querySelector<HTMLElement>(".number-line")?.style.transform ?? "";
    expect(line()).toBe("scaleX(1)");
    rerender(<AnimatedNumber value={100} variant="count" />);
    pass(100);
    expect(Number(visual(container))).toBeGreaterThan(0);
    expect(Number(visual(container))).toBeLessThan(100);
    expect(line()).not.toBe("scaleX(1)");
    pass(500);
    expect(visual(container)).toBe("100");
    expect(line()).toBe("scaleX(1)");
  });

  it("keeps the decimals of the final value while counting", () => {
    const { container, rerender } = render(<AnimatedNumber value={0} variant="big" />);
    rerender(<AnimatedNumber value={2.5} variant="big" />);
    pass(100);
    expect(visual(container)).toMatch(/^\d(,\d)?$/);
    expect(container.querySelector(".number-line")).toBeNull();
  });

  it("counts with a format in significant digits", () => {
    const format = { maximumSignificantDigits: 2 };
    const { container, rerender } = render(<AnimatedNumber value={0} variant="count" format={format} />);
    rerender(<AnimatedNumber value={1234} variant="count" format={format} />);
    pass(500);
    expect(visual(container)).toBe("1.200");
  });

  it("starts at `from`", () => {
    const { container } = render(<AnimatedNumber value={50} from={0} variant="count" />);
    expect(spoken(container)).toBe("50");
    expect(visual(container)).toBe("0");
    pass(500);
    expect(visual(container)).toBe("50");
  });

  it("turns a wheel on from 9 to 0 in one step, and back the other way", () => {
    const { container, rerender } = render(<AnimatedNumber value={9} />);
    const ones = (): number =>
      Number(/-?[\d.]+/.exec([...container.querySelectorAll<HTMLElement>(".number-column > span")].at(-1)?.style.transform ?? "")?.[0]);
    const nine = ones();
    rerender(<AnimatedNumber value={10} />);
    pass(50);
    expect(ones()).toBeLessThan(nine); // past the 9, towards the second 0
    pass(500);
    expect(ones()).toBeCloseTo(0);
    rerender(<AnimatedNumber value={9} />);
    pass(50);
    expect(ones()).toBeLessThan(nine);
    pass(500);
    expect(ones()).toBeCloseTo(nine);
  });

  it("stops the reels of the slot machine one after the other", () => {
    const { container, rerender } = render(<AnimatedNumber value={111} variant="slot" />);
    const reels = (): string[] =>
      [...container.querySelectorAll<HTMLElement>(".number-column > span")].map((reel) => reel.style.transform);
    const rest = reels()[0];
    rerender(<AnimatedNumber value={222} variant="slot" />);
    pass(2000);
    const target = reels()[0];
    expect(target).not.toBe(rest);
    rerender(<AnimatedNumber value={111} variant="slot" />);
    pass(450);
    expect(reels()[0]).toBe(rest);
    expect(reels()[2]).not.toBe(rest);
  });

  it("lets a card fall only where the digit changed", () => {
    const { container, rerender } = render(<AnimatedNumber value={1.5} variant="flip" />);
    expect(container.querySelector(".number-flip-falling")).toBeNull();
    rerender(<AnimatedNumber value={1.6} variant="flip" />);
    const falling = container.querySelectorAll(".number-flip-falling");
    expect(falling).toHaveLength(1);
    expect(falling[0]).toHaveTextContent("5");
    expect(container.querySelector(".number-flip-landing")).toHaveTextContent("6");
    expect(container.querySelector(".number-sign")).toHaveTextContent(",");
  });

  it("settles scrambled digits from the left", () => {
    const { container, rerender } = render(<AnimatedNumber value={1111} variant="scramble" />);
    expect(container.querySelector(".number-open")).toBeNull();
    rerender(<AnimatedNumber value={2222} variant="scramble" />);
    expect(container.querySelectorAll(".number-open")).toHaveLength(4);
    pass(120);
    const open = [...container.querySelectorAll(".number-digit")].map((each) => each.classList.contains("number-open"));
    expect(open[0]).toBe(false);
    expect(open.at(-1)).toBe(true);
    pass(500);
    expect(visual(container)).toBe("2.222");
  });

  it("deletes and types only what differs", () => {
    const { container, rerender } = render(<AnimatedNumber value={128} variant="retype" />);
    rerender(<AnimatedNumber value={136} variant="retype" />);
    const seen = new Set<string>();
    for (let step = 0; step < 40; step += 1) {
      seen.add(visual(container));
      pass(16);
    }
    expect([...seen]).toEqual(["128", "12", "1", "13", "136"]);
    expect(container.querySelector(".number-caret")).toBeNull();
  });

  it("points the way it moved", () => {
    const { container, rerender } = render(<AnimatedNumber value={8} variant="push" />);
    expect(container.querySelector(".number-arrow")).toBeNull();
    rerender(<AnimatedNumber value={7} variant="push" />);
    expect(container.querySelector(".number-arrow")).toHaveAttribute("data-way", "down");
    expect(container.querySelector(".number-leaving")).toHaveTextContent("8");
    expect(container.querySelector(".number-arriving")).toHaveTextContent("7");
    rerender(<AnimatedNumber value={9} variant="push" />);
    expect(container.querySelector(".number-arrow")).toHaveAttribute("data-way", "up");
  });
});
