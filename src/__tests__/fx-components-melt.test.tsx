import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { GooeyMelt } from "../fx/index.js";
import { pointer, reduce, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

const first = { src: "a.png", alt: "Bild A" };
const second = { src: "b.png", alt: "Bild B" };

class FakeImage {
  static made: FakeImage[] = [];
  crossOrigin = "";
  src = "";
  naturalWidth = 0;
  naturalHeight = 0;
  onload = (): void => undefined;
  onerror = (): void => undefined;
  constructor() {
    FakeImage.made.push(this);
  }
}

function fakeGl(linked = true) {
  const calls: string[] = [];
  const gl = new Proxy(
    {},
    {
      get: (_, name: string) => () => {
        calls.push(name);
        if (name === "getProgramParameter") return linked;
        if (name === "getExtension") return { loseContext: () => calls.push("loseContext") };
        return {};
      },
    },
  );
  return { gl, calls };
}

/** Lets both pictures arrive, with WebGL answering `gl`. */
async function load(gl: unknown, fail = false): Promise<void> {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(gl as never);
  await act(async () => {
    FakeImage.made.splice(0).forEach((image) => (fail ? image.onerror() : image.onload()));
  });
}

const start = (): void => {
  FakeImage.made = [];
  vi.stubGlobal("Image", FakeImage);
};

const tiles = (): HTMLElement[] => screen.getAllByRole("button");

describe("GooeyMelt", () => {
  it("merges on a tap, reports it and separates with Escape", () => {
    start();
    const onMergedChange = vi.fn();
    const { container } = render(<GooeyMelt first={first} second={second} onMergedChange={onMergedChange} />);
    const root = container.firstChild as HTMLElement;
    fireEvent.keyDown(tiles()[0]!, { key: "Escape" });
    fireEvent.click(tiles()[0]!);
    expect(onMergedChange).toHaveBeenLastCalledWith(true);
    expect(tiles()[1]).toHaveAttribute("aria-pressed", "true");
    tick(1000);
    expect(root.style.getPropertyValue("--fx-melt")).toBe("1");
    fireEvent.keyDown(tiles()[0]!, { key: "a" });
    fireEvent.keyDown(tiles()[0]!, { key: "Escape" });
    expect(onMergedChange).toHaveBeenLastCalledWith(false);
    tick(1000);
    expect(root.style.getPropertyValue("--fx-melt")).toBe("0");
  });

  it("follows a drag of either tile and settles on the nearer end", () => {
    start();
    const onMergedChange = vi.fn();
    vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(1000);
    const { container } = render(<GooeyMelt first={first} second={second} onMergedChange={onMergedChange} />);
    const root = container.firstChild as HTMLElement;
    const [left, right] = tiles() as [HTMLElement, HTMLElement];
    const at = (): number => Number(root.style.getPropertyValue("--fx-melt"));

    pointer(left, "pointermove", { x: 50 });
    pointer(left, "pointerdown", { x: 0 });
    pointer(left, "pointermove", { x: 2 });
    expect(at()).toBe(0);
    pointer(left, "pointermove", { x: 65 });
    expect(at()).toBeCloseTo(0.5);
    expect(root).toHaveAttribute("data-dragging");
    pointer(left, "pointermove", { x: 100 });
    pointer(left, "pointerup", { x: 100 });
    fireEvent.click(left);
    expect(onMergedChange).toHaveBeenCalledExactlyOnceWith(true);
    tick(1000);
    expect(at()).toBe(1);

    // the right tile moves apart towards the right
    pointer(right, "pointerdown", { x: 0 });
    pointer(right, "pointermove", { x: 130 });
    pointer(right, "pointercancel");
    tick(1000);
    expect(at()).toBe(1);
    pointer(right, "pointerup");

    // a press with the right button does nothing, one without movement is left to the click
    fireEvent.pointerDown(right, { button: 2 });
    pointer(right, "pointerdown", { x: 0 });
    pointer(right, "pointerup");
    fireEvent.click(right);
    expect(onMergedChange).toHaveBeenLastCalledWith(false);

    // a short pull that falls back changes nothing
    tick(1000);
    onMergedChange.mockClear();
    pointer(left, "pointerdown", { x: 0 });
    pointer(left, "pointermove", { x: 20 });
    pointer(left, "pointerup", { x: 20 });
    expect(onMergedChange).not.toHaveBeenCalled();
  });

  it("stays as the owner says when controlled and jumps with reduced motion", () => {
    start();
    reduce(true);
    const onMergedChange = vi.fn();
    const { container, rerender } = render(<GooeyMelt first={first} second={second} merged={false} onMergedChange={onMergedChange} />);
    fireEvent.click(tiles()[0]!);
    expect(onMergedChange).toHaveBeenCalledWith(true);
    expect(tiles()[0]).toHaveAttribute("aria-pressed", "false");
    rerender(<GooeyMelt first={first} second={second} merged onMergedChange={onMergedChange} />);
    expect((container.firstChild as HTMLElement).style.getPropertyValue("--fx-melt")).toBe("1");
  });

  it("draws the melted picture with WebGL and releases it again", async () => {
    start();
    let resize = (): void => undefined;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe = (): void => undefined;
        disconnect = (): void => undefined;
      },
    );
    const { gl, calls } = fakeGl();
    vi.stubGlobal("devicePixelRatio", 0);
    const { container, unmount } = render(<GooeyMelt first={first} second={second} defaultMerged />);
    Object.assign(FakeImage.made[0]!, { naturalWidth: 40, naturalHeight: 20 });
    await load(gl);
    expect(container.firstChild).toHaveAttribute("data-liquid");
    expect(container.querySelector("canvas")).not.toBeNull();
    const drawn = calls.filter((name) => name === "drawArrays").length;
    act(() => resize());
    act(() => resize());
    expect(calls.filter((name) => name === "drawArrays").length).toBe(drawn + 2);
    unmount();
    expect(calls).toContain("loseContext");
  });

  it.each([
    ["without WebGL", null],
    ["when the shader does not link", fakeGl(false).gl],
  ])("keeps the plain pictures %s", async (_, gl) => {
    start();
    vi.stubGlobal("ResizeObserver", undefined);
    const { container } = render(<GooeyMelt first={first} second={second} />);
    await load(gl);
    expect(container.querySelector("canvas")).toBeNull();
    expect(container.firstChild).not.toHaveAttribute("data-liquid");
  });

  it("keeps the plain pictures when one fails and ignores late ones", async () => {
    start();
    const { container, unmount } = render(<GooeyMelt first={first} second={second} />);
    await load(fakeGl().gl, true);
    expect(container.querySelector("canvas")).toBeNull();
    unmount();

    const late = render(<GooeyMelt first={first} second={second} />);
    late.unmount();
    await load(fakeGl().gl);
    expect(document.querySelector("canvas")).toBeNull();
  });
});
