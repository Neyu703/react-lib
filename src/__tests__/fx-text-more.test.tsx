import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  AsciiText,
  CircleText,
  CurvedText,
  DepthText,
  FallingText,
  FocusWords,
  GlitchText,
  MaskedText,
  ParticleText,
  ProximityText,
  RollingNumber,
  RotatingWords,
  ScrollWords,
  SplitFlap,
  StrokeText,
  TechText,
  TextTrail,
  VelocityRows,
  WarpText,
} from "../fx/index.js";
import { pointer, reduce, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

const rect = (left: number, top: number, width: number, height: number): DOMRect => new DOMRect(left, top, width, height);

/** A 2d context that accepts every call; `alpha` is what each pixel reads back as. */
const fakeContext = (alpha = 255) => {
  const ctx = {
    canvas: document.createElement("canvas"),
    setTransform: vi.fn(),
    getTransform: () => ({ a: 1 }),
    measureText: () => ({ width: 1000 }),
    getImageData: (_x: number, _y: number, width: number, height: number) => ({
      width,
      data: new Uint8ClampedArray(width * height * 4).fill(alpha),
    }),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    drawImage: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx as never);
  return ctx;
};

const sized = (width: number, height: number): void => {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(width);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(height);
};

describe("RollingNumber", () => {
  it("rolls digits and leaves other characters", () => {
    const { container, rerender } = render(<RollingNumber value={9} />);
    const wheel = (): string[] => Array.from(container.querySelectorAll<HTMLElement>(".fx-wheel > span"), (node) => node.style.getPropertyValue("--fx-digit"));
    expect(wheel()).toEqual(["9"]);
    rerender(<RollingNumber value={1205} format={(n) => `${n} €`} />);
    expect(wheel()).toEqual(["1", "2", "0", "5"]);
    expect(container.querySelector(".fx-sr")).toHaveTextContent("1205 €");
  });

  it("waits at zero while off screen", () => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    const { container } = render(<RollingNumber value={5} />);
    expect(container.querySelector<HTMLElement>(".fx-wheel > span")!.style.getPropertyValue("--fx-digit")).toBe("0");
  });
});

describe("RotatingWords", () => {
  it("moves on to the next word and around", () => {
    const { container } = render(<RotatingWords words={["a b", "c"]} hold={100} />);
    const current = (): string => container.querySelector(".fx-current")!.textContent!;
    expect(current()).toBe("a\u00a0b");
    tick(100);
    expect(current()).toBe("c");
    expect(container.querySelector(".fx-gone")).toHaveTextContent("a b");
    tick(100);
    expect(current()).toBe("a\u00a0b");
  });

  it("rests with one word, none, or reduced motion", () => {
    reduce(true);
    const { container } = render(
      <>
        <RotatingWords words={["x", "y"]} />
        <RotatingWords words={["solo"]} />
        <RotatingWords words={[]} />
      </>,
    );
    tick(10_000);
    expect(container.querySelectorAll(".fx-current")).toHaveLength(2);
  });
});

describe("SplitFlap", () => {
  const shown = (container: HTMLElement): string => Array.from(container.querySelectorAll(".fx-tile"), (tile) => tile.textContent).join("");

  it("flips through the drum until the text stands", () => {
    const { container, rerender } = render(<SplitFlap text="ab€" length={4} speed={1} />);
    expect(shown(container)).toBe("    ");
    for (let step = 0; step < 5; step += 1) tick(1);
    expect(shown(container)).toBe("AB€ ");
    rerender(<SplitFlap text="ab€" length={6} speed={1} />);
    for (let step = 0; step < 60; step += 1) tick(1);
    expect(shown(container)).toBe("AB€   ");
  });

  it("shows the text at once with reduced motion", () => {
    reduce(true);
    const { container } = render(<SplitFlap text="go" />);
    expect(shown(container)).toBe("GO");
  });
});

describe("static text effects", () => {
  it("renders names and options", () => {
    const { container } = render(
      <>
        <GlitchText when="hover">g</GlitchText>
        <CircleText text="round" size={80} duration={3} />
        <MaskedText>m</MaskedText>
        <MaskedText image="a.png">n</MaskedText>
        <StrokeText text="st" />
        <StrokeText text="" />
        <TechText text="t" note="n" />
        <TechText text="u" />
      </>,
    );
    expect(container.querySelector(".fx-glitch")).toHaveClass("fx-hover");
    expect(screen.getByRole("img", { name: "round" })).toHaveStyle({ animationDuration: "3s" });
    expect(container.querySelectorAll(".fx-masked")[1]).toHaveStyle({ "--fx-image": 'url("a.png")' });
    expect(screen.getByRole("img", { name: "st" })).toHaveClass("fx-in");
    expect(container.querySelectorAll("small")).toHaveLength(1);
  });
});

describe("DepthText", () => {
  it("turns with the pointer and settles", () => {
    const { container } = render(<DepthText text="d" layers={2} />);
    const root = container.firstChild as HTMLElement;
    expect(root.querySelectorAll("[aria-hidden]")).toHaveLength(3);
    pointer(root, "pointermove", { x: 1, y: 1 });
    expect(root.style.getPropertyValue("--fx-x")).toBe("0.500");
    root.getBoundingClientRect = () => rect(0, 0, 10, 10);
    pointer(root, "pointermove", { x: 0, y: 10 });
    expect(root.style.getPropertyValue("--fx-y")).toBe("0.500");
    pointer(root, "pointerout");
    expect(root.getAttribute("style")).toBeNull();
    reduce(true);
    pointer(root, "pointermove");
    expect(root.getAttribute("style")).toBeNull();
  });
});

describe("ProximityText", () => {
  it("measures every character against the pointer", () => {
    const { container } = render(<ProximityText text="a b" radius={10} />);
    const root = container.firstChild as HTMLElement;
    const first = root.querySelector<HTMLElement>(".fx-char")!;
    pointer(root, "pointermove");
    expect(first.style.getPropertyValue("--fx-near")).toBe("1.000");
    pointer(root, "pointerout");
    expect(first.style.getPropertyValue("--fx-near")).toBe("0.000");
    reduce(true);
    pointer(root, "pointermove");
    expect(first.style.getPropertyValue("--fx-near")).toBe("0.000");
  });
});

describe("FocusWords", () => {
  it("glides on, is taken over by the pointer and resumes", () => {
    const { container } = render(<FocusWords text="one two" hold={100} />);
    const current = (): string => container.querySelector(".fx-current")!.textContent!;
    tick(100);
    expect(current()).toBe("two");
    fireEvent.pointerEnter(screen.getAllByText("one").at(-1)!);
    tick(500);
    expect(current()).toBe("one");
    fireEvent.pointerLeave(container.firstChild as Element);
    tick(100);
    expect(current()).toBe("two");
  });

  it("rests with reduced motion and copes with no words", () => {
    reduce(true);
    const { container } = render(<FocusWords text=" " />);
    tick(10_000);
    expect(container.querySelector(".fx-current")).toBeNull();
  });
});

describe("ScrollWords", () => {
  it("follows the scroll position", () => {
    const top = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(rect(0, window.innerHeight, 1, 1));
    const { container, unmount } = render(<ScrollWords text="a b" variant="float" />);
    const element = container.firstChild as HTMLElement;
    expect(element.style.getPropertyValue("--fx-progress")).toBe("0.000");
    top.mockReturnValue(rect(0, 0, 1, 1));
    fireEvent.scroll(document);
    expect(element.style.getPropertyValue("--fx-progress")).toBe("1.000");
    unmount();
  });

  it("is complete with reduced motion", () => {
    reduce(true);
    const { container } = render(<ScrollWords text="a" />);
    expect((container.firstChild as HTMLElement).style.getPropertyValue("--fx-progress")).toBe("1.000");
  });
});

describe("VelocityRows", () => {
  it("drifts, speeds up with the scroll and stops on unmount", () => {
    const { container, unmount } = render(<VelocityRows rows={["a", "b"]} speed={100} />);
    const rows = container.querySelectorAll<HTMLElement>(".fx-velocity-row");
    tick(100);
    const resting = rows[0]!.style.transform;
    vi.stubGlobal("scrollY", 500);
    fireEvent.scroll(window);
    tick(100);
    expect(rows[0]!.style.transform).not.toBe(resting);
    expect(rows[0]!.style.transform).toContain("skewX(-12deg)");
    vi.stubGlobal("scrollY", 0);
    fireEvent.scroll(window);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(400);
    tick(100);
    expect(rows[1]!.style.transform).toContain("translate3d(");
    unmount();
  });

  it("stands with reduced motion", () => {
    reduce(true);
    const { container } = render(<VelocityRows rows={["a"]} />);
    tick(100);
    expect(container.querySelector<HTMLElement>(".fx-velocity-row")!.style.transform).toBe("");
  });
});

describe("CurvedText", () => {
  it("runs, can be dragged and keeps the fling", () => {
    const { container, unmount } = render(<CurvedText text="hi" bend={-20} speed={60} />);
    const svg = container.querySelector("svg")!;
    svg.setPointerCapture = vi.fn();
    const path = container.querySelector("textPath")!;
    const offset = (): number => Number(path.getAttribute("startOffset"));
    pointer(svg, "pointermove", { x: 50 });
    tick(100);
    const running = offset();
    pointer(svg, "pointerdown", { x: 0 });
    pointer(svg, "pointermove", { x: 30 });
    tick(16);
    expect(offset()).not.toBe(running);
    const held = offset();
    tick(100);
    expect(offset()).toBe(held);
    pointer(svg, "pointerup");
    tick(32);
    expect(offset()).not.toBe(held);
    pointer(svg, "pointerdown");
    pointer(svg, "pointercancel");
    unmount();
  });

  it("stands with reduced motion", () => {
    reduce(true);
    const { container } = render(<CurvedText text="hi" />);
    tick(100);
    expect(container.querySelector("textPath")).not.toHaveAttribute("startOffset");
  });
});

describe("canvas text", () => {
  it("scatters particles home and pushes them from the pointer", () => {
    sized(40, 20);
    const ctx = fakeContext();
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const { container } = render(<ParticleText text="p" gap={10} />);
    tick(100);
    expect(ctx.fillRect).toHaveBeenCalled();
    pointer(container.firstChild as Element, "pointermove", { x: 20, y: 10 });
    tick(100);
    pointer(container.firstChild as Element, "pointermove", { x: 500, y: 500 });
    tick(100);
  });

  it("places particles at once with reduced motion, and none on empty pixels or no size", () => {
    reduce(true);
    sized(20, 20);
    const ctx = fakeContext();
    // a narrow word keeps the full size
    ctx.measureText = () => ({ width: 1 });
    render(<ParticleText text="p" gap={10} />);
    expect(ctx.fillRect).toHaveBeenCalledWith(10, 10, 6, 6);
    ctx.fillRect.mockClear();
    fakeContext(0);
    render(<ParticleText text="q" />);
    sized(0, 0);
    render(<ParticleText text="r" />);
  });

  it("writes ascii characters and stirs them near the pointer", () => {
    sized(100, 45);
    const ctx = fakeContext();
    vi.spyOn(Math, "random").mockReturnValue(0);
    const { container } = render(<AsciiText text="a" />);
    tick(50);
    expect(ctx.fillText).toHaveBeenCalled();
    pointer(container.firstChild as Element, "pointermove", { x: 5, y: 5 });
    tick(50);
    expect(ctx.fillText).toHaveBeenCalledWith(".", expect.any(Number), expect.any(Number));
  });

  it("draws no ascii without room or cover", () => {
    sized(0, 0);
    const ctx = fakeContext();
    render(<AsciiText text="a" />);
    tick(50);
    expect(ctx.fillText).not.toHaveBeenCalled();
    sized(100, 45);
    const empty = fakeContext(0);
    render(<AsciiText text="" />);
    tick(50);
    expect(empty.fillText).toHaveBeenCalledTimes(empty.save.mock.calls.length);
  });

  it.each(["wave", "fuzz"] as const)("bends the text as %s, stronger under the pointer", (variant) => {
    sized(30, 20);
    const ctx = fakeContext();
    const { container } = render(<WarpText text="w" variant={variant} />);
    tick(50);
    pointer(container.firstChild as Element, "pointermove");
    tick(50);
    expect(ctx.drawImage.mock.calls.length).toBeGreaterThan(2);
  });

  it("draws the text flat with reduced motion", () => {
    reduce(true);
    sized(30, 20);
    const ctx = fakeContext();
    ctx.measureText = () => ({ width: 0 });
    render(<WarpText text="w" />);
    expect(ctx.drawImage).toHaveBeenCalledTimes(1);
  });
});

describe("FallingText", () => {
  const frame = (ms: number): void => {
    for (let at = 0; at < ms; at += 16) tick(16);
  };

  it("drops on click, bounces inside the box and can be flicked", () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(20);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(30);
    sized(200, 100);
    vi.spyOn(Math, "random").mockReturnValue(1);
    const { container, unmount } = render(<FallingText text="a b" label="fall" />);
    const box = screen.getByRole("button", { name: "fall" });
    const word = container.querySelector<HTMLElement>(".fx-falling-word")!;
    fireEvent.click(box);
    frame(2000);
    expect(word.style.transform).toMatch(/, (79\.9\d*|80)px\)/);
    word.getBoundingClientRect = () => rect(0, 0, 10, 10);
    pointer(box, "pointermove", { x: 500, y: 500 });
    pointer(box, "pointermove", { x: 5, y: 5 });
    frame(100);
    expect(word.style.transform).not.toMatch(/, (79\.9\d*|80)px\)/);
    unmount();
  });

  it("pushes overlapping words apart along the shorter way", () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(20);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(30);
    sized(400, 100);
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    // a and b sit almost beside each other, c sits just below a
    const left: Record<string, number> = { a: 100, b: 128, c: 100 };
    const top: Record<string, number> = { a: 0, b: 0, c: 10 };
    vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
      return left[this.textContent!] ?? 0;
    });
    vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (this: HTMLElement) {
      return top[this.textContent!] ?? 0;
    });
    const { container } = render(<FallingText text="a b c" />);
    fireEvent.click(screen.getByRole("button"));
    frame(2000);
    const moved = Array.from(container.querySelectorAll<HTMLElement>(".fx-falling-word"), (word) => word.style.transform);
    expect(new Set(moved).size).toBe(3);
  });

  it("drops by key and on hover, but not with reduced motion", () => {
    const { container } = render(
      <>
        <FallingText text="key" />
        <FallingText text="hover" trigger="hover" />
        <FallingText text="still" />
      </>,
    );
    const [key, hover, still] = screen.getAllByRole("button");
    fireEvent.keyDown(key!, { key: "a" });
    fireEvent.keyDown(key!, { key: "Enter" });
    fireEvent.keyDown(key!, { key: " " });
    fireEvent.pointerEnter(hover!);
    frame(48);
    reduce(true);
    fireEvent.click(still!);
    frame(48);
    const moved = Array.from(container.querySelectorAll<HTMLElement>(".fx-falling-word"), (word) => word.style.transform !== "");
    expect(moved).toEqual([true, true, false]);
  });

  it("drops when it comes into view", () => {
    let report: (entries: { isIntersecting: boolean }[]) => void = () => undefined;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: typeof report) {
          report = callback;
        }
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
    const { container, unmount } = render(<FallingText text="v" trigger="view" />);
    act(() => report([{ isIntersecting: false }]));
    act(() => report([{ isIntersecting: true }]));
    frame(48);
    expect(container.querySelector<HTMLElement>(".fx-falling-word")!.style.transform).not.toBe("");
    unmount();
  });
});

describe("TextTrail", () => {
  it("leaves words behind that remove themselves", () => {
    const { container } = render(
      <TextTrail text="yo" spacing={10}>
        area
      </TextTrail>,
    );
    const area = container.firstChild as HTMLElement;
    pointer(area, "pointermove", { x: 2 });
    pointer(area, "pointermove", { x: 20 });
    pointer(area, "pointermove", { x: 0 });
    const words = container.querySelectorAll<HTMLElement>(".fx-trail-word");
    expect(words).toHaveLength(2);
    expect(words[1]!.style.rotate).toBe("360deg");
    fireEvent(words[0]!, new Event("animationend"));
    expect(container.querySelectorAll(".fx-trail-word")).toHaveLength(1);
    reduce(true);
    pointer(area, "pointermove", { x: 90 });
    expect(container.querySelectorAll(".fx-trail-word")).toHaveLength(1);
  });
});
