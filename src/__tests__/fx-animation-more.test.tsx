import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  BlurShape,
  BorderBeam,
  CubeField,
  CursorReticle,
  CursorTrail,
  Distortion,
  DitherVeil,
  EdgeBlur,
  Glare,
  Grain,
  ImageTrail,
  Marquee,
  NeonMark,
  Orbit,
  PixelSwap,
  ScrollExpand,
  StickerPeel,
} from "../fx/index.js";
import type { DistortionVariant } from "../fx/index.js";
import { createDistortion } from "../fx/animation/distortionRenderer.js";
import { TRAIL_SCENES, type Frame, type TrailVariant } from "../fx/animation/trailScenes.js";
import { pointer, reduce, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

/** A drawing context that accepts everything and remembers which methods ran. */
function fakeContext(calls: string[] = []): CanvasRenderingContext2D {
  const state: Record<string, unknown> = {};
  return new Proxy(state, {
    get: (target, name: string) => {
      if (name in target) return target[name];
      return (...args: unknown[]) => {
        calls.push(name);
        if (name === "createImageData") {
          return { data: new Uint8ClampedArray((args[0] as number) * (args[1] as number) * 4) };
        }
        return { addColorStop: () => undefined };
      };
    },
    set: (target, name: string, value) => {
      target[name] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}

function fakeGl(linked = true): { gl: unknown; calls: string[] } {
  const calls: string[] = [];
  const gl = new Proxy(
    {},
    {
      get: (_, name: string) => () => {
        calls.push(name);
        if (name === "getProgramParameter") return linked;
        if (name === "getExtension") return { loseContext: () => undefined };
        return {};
      },
    },
  );
  return { gl, calls };
}

const stubContexts = (twoD: CanvasRenderingContext2D | null, webgl: unknown = null): void => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    ((type: string) => (type === "2d" ? twoD : webgl)) as HTMLCanvasElement["getContext"],
  );
};

const size = (width: number, height: number): void => {
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(width);
  vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(height);
};

const box = (element: Element, rect: Partial<DOMRect>): void => {
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ...rect,
  } as DOMRect);
};

/** Stubs both observers and returns a way to report the element as on or off screen. */
function stubObservers(): { see: (visible: boolean) => void; resize: () => void } {
  const seen: ((entries: { isIntersecting: boolean }[]) => void)[] = [];
  const sized: (() => void)[] = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: (typeof seen)[number]) {
        seen.push(callback);
      }
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        sized.push(callback);
      }
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
  return {
    see: (visible) => act(() => seen.forEach((report) => report([{ isIntersecting: visible }]))),
    resize: () => act(() => sized.forEach((report) => report())),
  };
}

describe("trail scenes", () => {
  const variants = Object.keys(TRAIL_SCENES) as TrailVariant[];

  it.each(variants)("%s draws with a pointer, after a press and once it left", (variant) => {
    const calls: string[] = [];
    stubContexts(fakeContext());
    const scene = TRAIL_SCENES[variant]();
    const frame: Frame = {
      context: fakeContext(calls),
      width: 80,
      height: 60,
      delta: 0.05,
      time: 0,
      color: "red",
      pointer: { x: 10, y: 10, inside: false, presses: 0 },
    };
    const run = (frames: number): void => {
      for (let at = 0; at < frames; at++) {
        frame.time += frame.delta;
        scene(frame);
      }
    };
    run(1);
    frame.pointer = { x: 10, y: 10, inside: true, presses: 1 };
    run(2);
    for (let step = 0; step < 40; step++) {
      frame.pointer = { x: 10 + (step % 5) * 14, y: 20, inside: true, presses: 2 };
      run(3);
    }
    frame.pointer = { ...frame.pointer, inside: false };
    run(60);
    expect(calls).toContain("clearRect");
  });

  it("metaballs skip an empty area or a missing context", () => {
    const calls: string[] = [];
    const frame: Frame = {
      context: fakeContext(calls),
      width: 0,
      height: 0,
      delta: 0.02,
      time: 1,
      color: "red",
      pointer: { x: 0, y: 0, inside: false, presses: 0 },
    };
    stubContexts(fakeContext());
    TRAIL_SCENES.metaballs()(frame);
    stubContexts(null);
    TRAIL_SCENES.metaballs()({ ...frame, width: 20, height: 20 });
    expect(calls).not.toContain("drawImage");
  });
});

describe("CursorTrail", () => {
  it("counts each press once and takes a colour", () => {
    const calls: string[] = [];
    stubContexts(fakeContext(calls));
    size(80, 60);
    const { container } = render(
      <CursorTrail variant="splash" color="red">
        text
      </CursorTrail>,
    );
    const host = container.firstChild as HTMLElement;
    expect(container.querySelector("canvas")).toHaveStyle({ color: "rgb(255, 0, 0)" });
    pointer(host, "pointerdown", { x: 5, y: 5 });
    tick(50);
    pointer(host, "pointerup");
    tick(50);
    expect(calls).toContain("arc");
  });

  it("stays blank with reduced motion", () => {
    const calls: string[] = [];
    stubContexts(fakeContext(calls));
    reduce(true);
    render(<CursorTrail />);
    tick(50);
    expect(calls).not.toContain("clearRect");
  });
});

describe("ImageTrail", () => {
  it("drops pictures along the way and removes them after their run", () => {
    const { container } = render(<ImageTrail images={["a.png", "b.png"]} spacing={10} />);
    const host = container.firstChild as HTMLElement;
    pointer(host, "pointermove", { x: 0, y: 0 });
    pointer(host, "pointermove", { x: 5, y: 0 });
    expect(container.querySelectorAll("img")).toHaveLength(0);
    for (let step = 1; step <= 15; step++) pointer(host, "pointermove", { x: step * 20, y: 0 });
    expect(container.querySelectorAll("img")).toHaveLength(12);
    fireEvent(container.querySelector("img")!, new Event("webkitAnimationEnd", { bubbles: true }));
    expect(container.querySelectorAll("img")).toHaveLength(11);
    pointer(host, "pointerout");
    pointer(host, "pointermove", { x: 900, y: 0 });
    expect(container.querySelectorAll("img")).toHaveLength(11);
  });

  it("does nothing without pictures or with reduced motion", () => {
    const { container, rerender } = render(<ImageTrail images={[]} spacing={1} />);
    pointer(container.firstChild as Element, "pointermove", { x: 50 });
    reduce(true);
    rerender(<ImageTrail images={["a.png"]} spacing={1} />);
    pointer(container.firstChild as Element, "pointermove", { x: 90 });
    expect(container.querySelector("img")).toBeNull();
  });
});

describe("CursorReticle", () => {
  it("follows the pointer, locks onto targets and focus, and lets go", () => {
    const { container, unmount } = render(
      <CursorReticle>
        <button type="button">go</button>
        <p>text</p>
      </CursorReticle>,
    );
    const area = container.firstChild as HTMLElement;
    const mark = container.querySelector<HTMLElement>(".fx-reticle-mark")!;
    const button = screen.getByRole("button");
    box(button, { left: 10, top: 20, width: 30, height: 10 });
    pointer(area, "pointermove", { x: 50, y: 50, kind: "touch" });
    expect(area.dataset.shown).toBeUndefined();
    pointer(screen.getByText("text"), "pointermove", { x: 50, y: 50 });
    expect(mark.style.translate).toBe("36px 36px");
    pointer(button, "pointermove");
    expect(area.dataset.locked).toBe("true");
    expect(mark.style.width).toBe("42px");
    pointer(area, "pointerleave");
    expect(area.dataset.shown).toBeUndefined();
    fireEvent.focusIn(button);
    expect(area.dataset.locked).toBe("true");
    fireEvent.focusOut(button);
    fireEvent.focusIn(screen.getByText("text"));
    expect(area.dataset.locked).toBeUndefined();
    unmount();
  });

  it("draws a crosshair that never locks", () => {
    reduce(true);
    const { container } = render(
      <CursorReticle variant="crosshair">
        <button type="button">go</button>
      </CursorReticle>,
    );
    const area = container.firstChild as HTMLElement;
    pointer(screen.getByRole("button"), "pointermove", { x: 7, y: 8 });
    expect(area.style.getPropertyValue("--fx-x")).toBe("7px");
    expect(area).toHaveAttribute("data-still");
    fireEvent.focusIn(screen.getByRole("button"));
    expect(area.dataset.locked).toBeUndefined();
  });
});

describe("PixelSwap", () => {
  const covered = (element: Element): boolean => element.classList.contains("fx-covered");

  it("covers, swaps and uncovers on hover and focus", () => {
    const { container } = render(<PixelSwap first="one" second="two" duration={200} />);
    const root = container.firstChild as HTMLElement;
    const faces = container.querySelectorAll(".fx-swap-face");
    pointer(root, "pointerover");
    expect(covered(root)).toBe(true);
    tick(100);
    expect(covered(root)).toBe(false);
    expect(faces[1]).toHaveAttribute("data-shown", "true");
    pointer(root, "pointerout");
    tick(100);
    expect(faces[0]).toHaveAttribute("data-shown", "true");
    act(() => root.focus());
    tick(100);
    act(() => root.blur());
    tick(100);
    expect(faces[0]).toHaveAttribute("data-shown", "true");
  });

  it("toggles on click, Enter and Space", () => {
    render(<PixelSwap first="one" second="two" trigger="click" />);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(button, { key: "a" });
    fireEvent.keyDown(button, { key: "Enter" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    fireEvent.keyDown(button, { key: " " });
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("follows `active` when manual, at once with reduced motion", () => {
    reduce(true);
    const { container, rerender } = render(<PixelSwap first="one" second="two" trigger="manual" />);
    rerender(<PixelSwap first="one" second="two" trigger="manual" active />);
    expect(container.querySelectorAll(".fx-swap-face")[1]).toHaveAttribute("data-shown", "true");
    expect(container.firstChild).not.toHaveAttribute("tabindex");
  });
});

describe("ScrollExpand", () => {
  it("opens with the scroll position", () => {
    let top = 10_000;
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => ({ top }) as DOMRect);
    const { container, unmount } = render(<ScrollExpand from={0.5}>x</ScrollExpand>);
    const root = container.firstChild as HTMLElement;
    const progress = (): string => root.style.getPropertyValue("--fx-progress");
    expect(progress()).toBe("0.000");
    top = 0;
    fireEvent.scroll(window);
    fireEvent.resize(window);
    tick(20);
    expect(progress()).toBe("1.000");
    unmount();
  });

  it("is open from the start with reduced motion, also in a window without height", () => {
    reduce(true);
    vi.stubGlobal("innerHeight", 0);
    const { container } = render(<ScrollExpand>x</ScrollExpand>);
    expect((container.firstChild as HTMLElement).style.getPropertyValue("--fx-progress")).toBe("1.000");
  });
});

describe("decoration", () => {
  it("renders borders, marks and overlays", () => {
    const { container } = render(
      <>
        <BorderBeam variant="electric">a</BorderBeam>
        <BorderBeam variant="neon">b</BorderBeam>
        <NeonMark>c</NeonMark>
        <NeonMark variant="electric">d</NeonMark>
        <Glare className="extra">e</Glare>
        <EdgeBlur />
        <EdgeBlur edge="left" size="10px" strength={16} />
        <Grain />
        <Grain animated={false} />
        <Orbit center="hub" reverse>
          <i>1</i>
          <i>2</i>
        </Orbit>
        <Orbit>
          <i>3</i>
        </Orbit>
        <Marquee vertical>
          <i>4</i>
        </Marquee>
      </>,
    );
    expect(container.querySelectorAll("filter")).toHaveLength(2);
    expect(container.querySelectorAll("animate")).toHaveLength(2);
    expect(container.querySelector(".fx-neonmark-electric > span")).toBeInTheDocument();
    expect(container.querySelectorAll(".fx-edge-blur i")).toHaveLength(10);
    expect(container.querySelectorAll(".fx-live")).toHaveLength(1);
    expect(container.querySelectorAll(".fx-orbit-item")).toHaveLength(3);
    expect(container.querySelector(".fx-vertical")).toBeInTheDocument();
  });

  it("holds the electric filter still with reduced motion", () => {
    reduce(true);
    const { container } = render(<BorderBeam variant="electric">a</BorderBeam>);
    expect(container.querySelector("animate")).toBeNull();
  });

  it("brings the outline into focus under the pointer", () => {
    const { container } = render(<BlurShape shape="triangle">x</BlurShape>);
    const root = container.firstChild as HTMLElement;
    pointer(root, "pointermove", { x: 4, y: 5 });
    expect(root.style.getPropertyValue("--fx-x")).toBe("4px");
    pointer(root, "pointerdown", { x: 6, y: 7 });
    expect(root.style.getPropertyValue("--fx-y")).toBe("7px");
  });
});

describe("DitherVeil", () => {
  it("lifts on hover and focus and closes again", () => {
    const calls: string[] = [];
    const observers = stubObservers();
    stubContexts(fakeContext(calls));
    size(24, 24);
    const { container } = render(<DitherVeil color="red">secret</DitherVeil>);
    const root = container.firstChild as HTMLElement;
    tick(20);
    observers.resize();
    expect(calls).toContain("fillRect");
    pointer(root, "pointerover");
    tick(1000);
    expect(root).toHaveClass("fx-open");
    pointer(root, "pointerout", { kind: "touch" });
    expect(root).toHaveClass("fx-open");
    pointer(root, "pointerout");
    tick(100);
    expect(root).not.toHaveClass("fx-open");
    act(() => root.focus());
    expect(root).toHaveClass("fx-open");
    act(() => root.blur());
    tick(1000);
    expect(root).not.toHaveClass("fx-open");
  });

  it("opens at once with reduced motion and copes without a canvas", () => {
    reduce(true);
    stubContexts(null);
    const { container } = render(<DitherVeil revealed>secret</DitherVeil>);
    tick(20);
    expect(container.firstChild).toHaveClass("fx-open");
  });
});

describe("CubeField", () => {
  it("turns cubes towards the pointer and sends a wave", () => {
    const { container, unmount } = render(<CubeField columns={2} rows={2} />);
    const field = container.firstChild as HTMLElement;
    const cube = container.querySelector<HTMLElement>(".fx-cube")!;
    pointer(field, "pointermove");
    box(field, { width: 100, height: 100 });
    pointer(field, "pointermove", { x: 25, y: 25 });
    expect(cube.style.getPropertyValue("--fx-glow")).toBe("1.00");
    pointer(field, "pointerleave");
    expect(cube.style.getPropertyValue("--fx-glow")).toBe("0.00");
    pointer(field, "pointerdown", { x: 25, y: 25 });
    tick(500);
    expect(cube).toHaveClass("fx-wave");
    unmount();
  });

  it("stands still with reduced motion", () => {
    reduce(true);
    const { container } = render(<CubeField />);
    pointer(container.firstChild as Element, "pointermove", { x: 5 });
    expect(container.querySelector<HTMLElement>(".fx-cube")!.style.getPropertyValue("--fx-glow")).toBe("");
    expect(container.querySelectorAll(".fx-cube")).toHaveLength(40);
  });
});

describe("StickerPeel", () => {
  it("moves by dragging and by keys", () => {
    render(<StickerPeel label="sticker">x</StickerPeel>);
    const sticker = screen.getByRole("button", { name: "sticker" });
    pointer(sticker, "pointermove", { x: 9, y: 9 });
    expect(sticker.style.translate).toBe("");
    pointer(sticker, "pointerdown", { x: 0, y: 0 });
    expect(sticker).toHaveClass("fx-held");
    pointer(sticker, "pointermove", { x: 20, y: 10 });
    expect(sticker.style.translate).toBe("20px 10px");
    pointer(sticker, "pointerup");
    expect(sticker).not.toHaveClass("fx-held");
    fireEvent.keyDown(sticker, { key: "ArrowRight" });
    fireEvent.keyDown(sticker, { key: "ArrowUp" });
    expect(sticker.style.translate).toBe("36px -6px");
    fireEvent.keyDown(sticker, { key: "ArrowLeft" });
    fireEvent.keyDown(sticker, { key: "ArrowDown" });
    fireEvent.keyDown(sticker, { key: "a" });
    expect(sticker.style.translate).toBe("20px 10px");
    fireEvent.keyDown(sticker, { key: "Home" });
    expect(sticker.style.translate).toBe("0px 0px");
  });
});

describe("Distortion", () => {
  class FakeImage {
    static last: FakeImage;
    width = 40;
    height = 20;
    crossOrigin = "";
    src = "";
    onload = (): void => undefined;
    onerror = (): void => undefined;
    constructor() {
      FakeImage.last = this;
    }
  }

  const withImage = (): void => vi.stubGlobal("Image", FakeImage);

  it.each(["ripple", "mesh", "metal", "laser", "strands", "orb"] as DistortionVariant[])(
    "%s draws and reacts to the pointer",
    (variant) => {
      withImage();
      const observers = stubObservers();
      const { gl, calls } = fakeGl();
      stubContexts(fakeContext(), gl);
      size(100, 80);
      const { container, unmount } = render(<Distortion variant={variant} image="a.png" label="art" />);
      if (["ripple", "mesh", "metal"].includes(variant)) {
        expect(screen.getByRole("img")).toHaveAttribute("aria-busy", "true");
        act(() => FakeImage.last.onload());
      }
      const host = container.firstChild as HTMLElement;
      expect(host).toHaveClass("fx-ready");
      box(host.querySelector("canvas")!, { width: 100, height: 80 });
      observers.see(true);
      pointer(host, "pointermove", { x: 10, y: 10 });
      tick(200);
      pointer(host, "pointermove", { x: 60, y: 40 });
      tick(200);
      pointer(host, "pointerdown", { x: 70, y: 40 });
      tick(200);
      pointer(host, "pointerleave");
      observers.see(false);
      tick(50);
      expect(calls).toContain("drawElements");
      unmount();
    },
  );

  it("draws one still frame with reduced motion", () => {
    reduce(true);
    const { gl, calls } = fakeGl();
    stubContexts(null, gl);
    render(<Distortion variant="orb">inside</Distortion>);
    tick(100);
    expect(calls.filter((name) => name === "drawElements")).toHaveLength(1);
  });

  it("shows the plain picture without WebGL", () => {
    withImage();
    stubContexts(null, null);
    const { container } = render(<Distortion image="a.png" />);
    act(() => FakeImage.last.onload());
    expect(container.firstChild).toHaveClass("fx-failed");
    expect(container.querySelector("img")).toHaveAttribute("src", "a.png");
  });

  it("fails on a broken picture, a missing one or a broken shader", () => {
    withImage();
    const { gl } = fakeGl(false);
    stubContexts(null, gl);
    const broken = render(<Distortion image="a.png" />);
    act(() => FakeImage.last.onerror());
    expect(broken.container.firstChild).toHaveClass("fx-failed");
    expect(render(<Distortion />).container.firstChild).toHaveClass("fx-failed");
    expect(render(<Distortion variant="laser" />).container.firstChild).toHaveClass("fx-failed");
  });

  it("ignores a picture that arrives after it is gone", () => {
    withImage();
    const { container, unmount } = render(<Distortion image="a.png" />);
    const image = FakeImage.last;
    unmount();
    act(() => {
      image.onload();
      image.onerror();
    });
    expect(container).toBeEmptyDOMElement();
  });

  it("works without any size and skips work in a hidden tab", () => {
    const { gl, calls } = fakeGl();
    // a real 2d context hands any CSS colour back as hex, and ignores what is assigned here
    const palette = Object.defineProperty({}, "fillStyle", { get: () => "#112233", set: () => undefined });
    stubContexts(palette as CanvasRenderingContext2D, gl);
    vi.stubGlobal("devicePixelRatio", 0);
    const host = document.createElement("div");
    const canvas = host.appendChild(document.createElement("canvas"));
    const surface = createDistortion(canvas, "strands", null, false)!;
    pointer(host, "pointermove", { x: 1 });
    // a second move right away is too soon for another ripple
    pointer(host, "pointermove", { x: 2 });
    tick(50);
    vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    const drawn = calls.length;
    tick(50);
    expect(calls).toHaveLength(drawn);
    surface.destroy();
  });
});
