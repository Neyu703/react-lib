import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BallPit, LiquidInk, TileWall } from "../fx/backgrounds/index.js";
import { stepBalls, type Ball } from "../fx/backgrounds/balls.js";
import { createFluid, paintFluid, stepFluid, stir } from "../fx/backgrounds/fluid.js";
import { pointer, reduce, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

let size = [200, 100];

function fakeCanvas() {
  const ctx = {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    createRadialGradient: () => ({ addColorStop: vi.fn() }),
    createImageData: (width: number, height: number) => ({ data: new Uint8ClampedArray(width * height * 4) }),
    putImageData: vi.fn(),
    drawImage: vi.fn(),
    imageSmoothingQuality: "low",
    fillStyle: "",
    canvas: document.createElement("canvas"),
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx as never);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => size[0]!);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(() => size[1]!);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 200, height: 100 } as DOMRect);
  return ctx;
}

const ball = (x: number, y: number, vx = 0, vy = 0, r = 10): Ball => ({ x, y, vx, vy, r });
const room = { width: 100, height: 100, gravity: 0 };

describe("stepBalls", () => {
  it("parts two balls that meet and swaps their direction", () => {
    const balls = [ball(40, 50, 100), ball(55, 50, -100)];
    stepBalls(balls, room, 0);
    expect(balls[1]!.x - balls[0]!.x).toBeCloseTo(20);
    expect(balls[0]!.vx).toBeLessThan(0);
    expect(balls[1]!.vx).toBeGreaterThan(0);
  });

  it("separates balls on the same spot and leaves leaving ones their speed", () => {
    const stacked = [ball(50, 50), ball(50, 50)];
    stepBalls(stacked, room, 0);
    expect(stacked[0]!.x).not.toBe(stacked[1]!.x);
    const leaving = [ball(45, 50, -5), ball(55, 50, 5)];
    stepBalls(leaving, room, 0);
    expect([leaving[0]!.vx, leaving[1]!.vx]).toEqual([-5, 5]);
  });

  it("keeps every ball inside the walls", () => {
    const balls = [ball(2, 2, -10, -10), ball(98, 98, 10, 10)];
    stepBalls(balls, room, 0);
    expect(balls.map(({ x, y }) => [x, y])).toEqual([[10, 10], [90, 90]]);
    expect(balls[0]!.vx).toBeGreaterThan(0);
    expect(balls[1]!.vy).toBeLessThan(0);
  });

  it("is shoved by the pusher, even from its very middle", () => {
    const balls = [ball(55, 50), ball(20, 20)];
    stepBalls(balls, { ...room, pusher: { x: 50, y: 50, r: 10 } }, 0);
    expect(balls[0]!.x).toBeCloseTo(70);
    expect(balls[1]!.x).toBe(20);
    const middle = [ball(50, 50)];
    expect(() => stepBalls(middle, { ...room, pusher: { x: 50, y: 50, r: 10 } }, 0)).not.toThrow();
  });
});

describe("fluid", () => {
  it("carries the dye along the push and paints it", () => {
    const fluid = createFluid(24, 24);
    stir(fluid, 8, 12, 12, 0, [255, 0, 0], 3);
    for (let i = 0; i < 10; i++) stepFluid(fluid, 1 / 30);
    const pixels = new Uint8ClampedArray(24 * 24 * 4);
    paintFluid(fluid, pixels);
    const alpha = (x: number) => pixels[(12 * 24 + x) * 4 + 3]!;
    expect(alpha(11)).toBeGreaterThan(alpha(5));
    expect(pixels[(12 * 24 + 10) * 4]).toBeGreaterThan(200);
    expect(alpha(0)).toBe(0);
  });
});

describe("TileWall", () => {
  it("deals the cards over the rows and hides the copy that closes the loop", () => {
    const { container } = render(<TileWall items={["a", "b", "c", "d"]} rows={2} tilt={5} duration={9} className="x" />);
    const lists = [...container.querySelectorAll("ul")];
    expect(lists.map((list) => list.textContent)).toEqual(["ac", "ac", "bd", "bd"]);
    expect(lists[1]!.getAttribute("aria-hidden")).toBe("true");
    expect(lists[0]!.hasAttribute("aria-hidden")).toBe(false);
    expect((container.firstChild as HTMLElement).className).toBe("fx-wall x");
  });

  it("leans with the pointer and returns when it leaves", () => {
    fakeCanvas();
    const { container } = render(<TileWall items={["a"]} rows={0} />);
    const wall = container.firstChild as HTMLElement;
    pointer(wall, "pointermove", { x: 150, y: 0 });
    expect(wall.style.getPropertyValue("--fx-wall-x")).toBe("0.250");
    fireEvent.pointerLeave(wall);
    expect(wall.style.getPropertyValue("--fx-wall-x")).toBe("");
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, width: 0 } as DOMRect);
    pointer(wall, "pointermove", { x: 150, y: 0 });
    expect(wall.style.getPropertyValue("--fx-wall-x")).toBe("0.000");
  });
});

describe("BallPit", () => {
  it("draws every ball, takes a shove and a blast", () => {
    const ctx = fakeCanvas();
    size = [200, 100];
    const { container } = render(<BallPit count={5} />);
    const host = container;
    tick(50);
    expect(ctx.arc.mock.calls.length % 5).toBe(0);
    const at = () => ctx.arc.mock.calls.slice(-5).map(([x, y]) => [x, y]);
    const before = at();
    pointer(host, "pointerdown", { x: before[0]![0] as number, y: before[0]![1] as number });
    tick(100);
    expect(at()).not.toEqual(before);
    pointer(host, "pointerleave");
    tick(16);
  });

  it("shows the balls already settled without motion", () => {
    const ctx = fakeCanvas();
    size = [200, 100];
    reduce(true);
    render(<BallPit count={3} gravity={2000} />);
    expect(ctx.arc).toHaveBeenCalledTimes(3);
    expect(Math.min(...ctx.arc.mock.calls.map(([, y, r]) => (y as number) + (r as number)))).toBeGreaterThan(60);
  });

  it("draws nothing in an empty box", () => {
    const ctx = fakeCanvas();
    size = [0, 0];
    render(<BallPit />);
    tick(50);
    expect(ctx.arc).not.toHaveBeenCalled();
  });
});

describe("LiquidInk", () => {
  it("flows on its own, follows the pointer and keeps one grid per size", () => {
    const ctx = fakeCanvas();
    size = [200, 100];
    const { container } = render(<LiquidInk detail={32} />);
    tick(100);
    expect(ctx.drawImage).toHaveBeenCalled();
    pointer(container, "pointermove", { x: 20, y: 20 });
    tick(20);
    pointer(container, "pointermove", { x: 90, y: 60 });
    tick(20);
    tick(20);
    pointer(container, "pointerdown", { x: 90, y: 60 });
    tick(20);
    pointer(container, "pointerleave");
    tick(20);
    expect(ctx.putImageData.mock.calls.length).toBeGreaterThan(5);
  });

  it("shows stirred water once without motion, and nothing in an empty box", () => {
    const ctx = fakeCanvas();
    size = [100, 200];
    reduce(true);
    render(<LiquidInk detail={24} colors={["#ff0000", "nonsense"]} />);
    expect(ctx.drawImage).toHaveBeenCalledTimes(1);
    const pixels = (ctx.putImageData.mock.calls[0]![0] as { data: Uint8ClampedArray }).data;
    expect(pixels.some((value) => value > 0)).toBe(true);
    size = [0, 0];
    render(<LiquidInk />);
    expect(ctx.drawImage).toHaveBeenCalledTimes(1);
  });
});
