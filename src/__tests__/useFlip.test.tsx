import { render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { motionMs, useFlip } from "../index.js";

interface Rect {
  left: number;
  top: number;
}
let rects: Record<string, Rect> = {};
const animate = vi.fn((..._args: unknown[]) => ({}) as Animation);
let animations: { onfinish: (() => void) | null }[] = [];

function Tiles({ keys, token }: { keys: string[]; token: unknown }) {
  const ref = useRef<HTMLDivElement>(null);
  useFlip(ref, token);
  return (
    <div ref={ref}>
      {keys.map((key) => (
        <section
          key={key}
          data-tile={key}
        >
          {key}
        </section>
      ))}
    </div>
  );
}

beforeEach(() => {
  rects = { a: { left: 0, top: 0 }, b: { left: 100, top: 0 }, c: { left: 0, top: 50 } };
  animate.mockClear();
  animations = [];
  document.documentElement.style.setProperty("--motion", "0.2s");
  HTMLElement.prototype.animate = function (this: HTMLElement, ...args: unknown[]) {
    animate.call(this, ...args);
    const animation = { onfinish: null };
    animations.push(animation);
    return animation as unknown as Animation;
  } as HTMLElement["animate"];
  HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
    const at = rects[this.dataset.tile ?? ""] ?? { left: 0, top: 0 };
    return { ...at, width: 80, height: 40, right: 0, bottom: 0, x: 0, y: 0, toJSON: () => "" };
  };
});
afterEach(() => {
  document.documentElement.style.removeProperty("--motion");
  delete (HTMLElement.prototype as { animate?: unknown }).animate;
});

describe("motionMs", () => {
  it("reads seconds and milliseconds, and 0 when switched off or unset", () => {
    expect(motionMs()).toBe(200);
    document.documentElement.style.setProperty("--motion", "450ms");
    expect(motionMs()).toBe(450);
    document.documentElement.style.setProperty("--motion", "0s");
    expect(motionMs()).toBe(0);
    document.documentElement.style.removeProperty("--motion");
    expect(motionMs()).toBe(0);
  });
});

describe("useFlip", () => {
  it("animates nothing on the first paint or while the token stays the same", () => {
    const { rerender } = render(
      <Tiles
        keys={["a", "b"]}
        token={1}
      />,
    );
    rerender(
      <Tiles
        keys={["a", "b"]}
        token={1}
      />,
    );
    expect(animate).not.toHaveBeenCalled();
  });

  it("lets tiles glide from their old place, grows new ones in and fades removed ones out", () => {
    const { container, rerender } = render(
      <Tiles
        keys={["a", "b"]}
        token={1}
      />,
    );
    rects = { a: { left: 0, top: 0 }, b: { left: 100, top: 60 }, c: { left: 0, top: 50 } };
    rerender(
      <Tiles
        keys={["b", "c"]}
        token={2}
      />,
    );
    const calls = animate.mock.calls.map(([frames]) => frames as Record<string, string>[]);
    expect(calls).toContainEqual([{ transform: "translate(0px, -60px)" }, { transform: "none" }]); // b moved down
    expect(calls).toContainEqual([
      { opacity: 0, transform: "scale(0.92)" },
      { opacity: 1, transform: "none" },
    ]); // c is new
    expect(calls).toContainEqual([
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "scale(0.92)" },
    ]); // a is gone
    // leaving is shorter than arriving and does not ease in
    expect(animate.mock.calls.at(-1)?.[1]).toEqual({ duration: 150, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    const ghost = container.querySelector(".flip-ghost") as HTMLElement;
    expect(ghost).toHaveTextContent("a");
    expect(ghost.style.position).toBe("absolute");
  });

  it("does not move a tile that stayed where it was", () => {
    const { rerender } = render(
      <Tiles
        keys={["a", "b"]}
        token={1}
      />,
    );
    rerender(
      <Tiles
        keys={["a", "b"]}
        token={2}
      />,
    );
    expect(animate).not.toHaveBeenCalled();
  });

  it("removes a ghost of the last change before the next one", () => {
    const { container, rerender } = render(
      <Tiles
        keys={["a", "b"]}
        token={1}
      />,
    );
    rerender(
      <Tiles
        keys={["b"]}
        token={2}
      />,
    );
    expect(container.querySelectorAll(".flip-ghost")).toHaveLength(1);
    rerender(
      <Tiles
        keys={["b"]}
        token={2}
      />,
    );
    expect(container.querySelectorAll(".flip-ghost")).toHaveLength(0);
  });

  it("stays still with the animations switched off or without Web Animations", () => {
    document.documentElement.style.setProperty("--motion", "0s");
    const { rerender } = render(
      <Tiles
        keys={["a", "b"]}
        token={1}
      />,
    );
    rerender(
      <Tiles
        keys={["b"]}
        token={2}
      />,
    );
    expect(animate).not.toHaveBeenCalled();
    document.documentElement.style.setProperty("--motion", "0.2s");
    delete (HTMLElement.prototype as { animate?: unknown }).animate;
    rerender(
      <Tiles
        keys={["a", "b"]}
        token={3}
      />,
    );
    expect(animate).not.toHaveBeenCalled();
  });
});

describe("useFlip without a container or with a leaving tile", () => {
  it("does nothing while the ref points nowhere", () => {
    function Lost() {
      useFlip({ current: null }, 1);
      return null;
    }
    expect(() => render(<Lost />)).not.toThrow();
    expect(animate).not.toHaveBeenCalled();
  });

  it("removes the ghost of a removed tile once its fade has finished", () => {
    const { rerender, container } = render(
      <Tiles
        keys={["a", "b"]}
        token={1}
      />,
    );
    rerender(
      <Tiles
        keys={["a"]}
        token={2}
      />,
    );
    expect(container.querySelectorAll(".flip-ghost")).toHaveLength(1);
    animations.forEach((animation) => animation.onfinish?.());
    expect(container.querySelectorAll(".flip-ghost")).toHaveLength(0);
  });
});
