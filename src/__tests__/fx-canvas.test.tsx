import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useCanvas, type CanvasFrame } from "../fx/canvas.js";
import { pointer, reduce, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

function Probe({ draw }: { draw: (frame: CanvasFrame) => void }) {
  const ref = useCanvas(draw);
  return (
    <div>
      <canvas ref={ref} />
    </div>
  );
}

const fakeContext = (): void => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ setTransform: vi.fn() } as never);
};

describe("useCanvas", () => {
  it("does nothing without a 2d context", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const draw = vi.fn();
    render(<Probe draw={draw} />);
    tick(100);
    expect(draw).not.toHaveBeenCalled();
  });

  it("draws every frame and follows the pointer on the parent", () => {
    fakeContext();
    const frames: CanvasFrame["pointer"][] = [];
    let time = 0;
    const { container, unmount } = render(
      <Probe
        draw={(frame) => {
          frames.push({ ...frame.pointer });
          time = frame.time;
        }}
      />,
    );
    const host = container.firstChild as Element;
    tick(50);
    expect(time).toBeGreaterThan(0);
    pointer(host, "pointerdown", { x: 3, y: 4 });
    tick(16);
    expect(frames.at(-1)).toEqual({ x: 3, y: 4, inside: true, down: true });
    pointer(host, "pointerup");
    tick(16);
    expect(frames.at(-1)!.down).toBe(false);
    pointer(host, "pointerdown");
    pointer(host, "pointerleave");
    tick(16);
    expect(frames.at(-1)).toMatchObject({ inside: false, down: false });
    unmount();
    const count = frames.length;
    tick(100);
    expect(frames).toHaveLength(count);
  });

  it("draws once with reduced motion", () => {
    fakeContext();
    reduce(true);
    const draw = vi.fn();
    render(<Probe draw={draw} />);
    tick(100);
    expect(draw).toHaveBeenCalledTimes(1);
    expect(draw.mock.calls[0]![0]).toMatchObject({ still: true, delta: 0 });
  });

  it("stops off screen and follows its size", () => {
    fakeContext();
    let report: (entries: { isIntersecting: boolean }[]) => void = () => undefined;
    let resized: () => void = () => undefined;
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
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe = vi.fn();
        disconnect = disconnect;
      },
    );
    vi.stubGlobal("devicePixelRatio", 0);
    const draw = vi.fn();
    const { unmount } = render(<Probe draw={draw} />);
    resized();
    report([{ isIntersecting: false }]);
    tick(100);
    expect(draw).not.toHaveBeenCalled();
    report([{ isIntersecting: true }]);
    tick(100);
    expect(draw).toHaveBeenCalled();
    unmount();
    expect(disconnect).toHaveBeenCalledTimes(2);
  });
});
