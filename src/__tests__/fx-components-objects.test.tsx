import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { GlassLens, Lanyard, ModelViewer, parseObj } from "../fx/index.js";
import { pointer, reduce, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

const OBJ = `# a tetrahedron
v 1 1 1
v -1 -1 1
v -1 1 -1
v 1 -1 -1
f 1/1 2/2 3/3
f 1 4 2
f -4 -2 -1
f 2 4 3
f 1 2
f 1 2 9`;

const fakeContext = () => {
  const context = {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    fillStyle: "",
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as never);
  return context;
};

describe("ModelViewer", () => {
  it("reads vertices and faces of an OBJ text", () => {
    const mesh = parseObj(OBJ);
    expect(mesh.points).toHaveLength(4);
    expect(mesh.faces).toHaveLength(4);
    expect(mesh.faces[2]).toEqual([0, 2, 3]);
  });

  it("draws the front faces and turns by drag and arrows", () => {
    const context = fakeContext();
    render(<ModelViewer label="Model" model={OBJ} />);
    const canvas = screen.getByRole("img", { name: "Model" });
    // Before the first frame there is nothing to redraw yet
    fireEvent.keyDown(canvas, { key: "ArrowUp" });
    tick(100);
    expect(context.fill).toHaveBeenCalled();
    pointer(canvas, "pointermove", { x: 5 });
    for (const end of ["pointerup", "pointercancel"]) {
      pointer(canvas, "pointerdown", { x: 0, y: 0 });
      context.clearRect.mockClear();
      pointer(canvas, "pointermove", { x: 30, y: -10 });
      expect(context.clearRect).toHaveBeenCalled();
      tick(20);
      pointer(canvas, end);
    }
    context.clearRect.mockClear();
    for (const name of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "x"]) fireEvent.keyDown(canvas, { key: name });
    expect(context.clearRect).toHaveBeenCalledTimes(4);
  });

  it("accepts points and faces, also a flat one without area", () => {
    const context = fakeContext();
    render(
      <ModelViewer
        label="Flat"
        speed={0}
        model={{
          points: [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
          ],
          faces: [[0, 1, 2]],
        }}
      />,
    );
    tick(50);
    fireEvent.keyDown(screen.getByRole("img"), { key: "ArrowUp" });
    expect(context.fill).toHaveBeenCalled();
  });
});

describe("Lanyard", () => {
  const badge = (): HTMLElement => screen.getByRole("button", { name: "Badge" });
  const offset = (): number => parseFloat(badge().style.transform.slice("translate(".length));

  it("falls in, is dragged and comes to rest", () => {
    const { unmount } = render(<Lanyard label="Badge">me</Lanyard>);
    tick(100);
    expect(offset()).not.toBe(0);
    pointer(badge(), "pointermove", { x: 9 });
    pointer(badge(), "pointerup");
    fireEvent(badge(), new MouseEvent("pointerdown", { bubbles: true, button: 2 }));
    pointer(badge(), "pointerdown", { x: 0, y: 0 });
    const held = offset();
    pointer(badge(), "pointermove", { x: held < 0 ? 500 : -500, y: 500 });
    expect(Math.abs(offset())).toBe(110);
    pointer(badge(), "pointerup");
    tick(12000);
    expect(Math.abs(offset())).toBeLessThan(1);
    pointer(badge(), "pointerdown");
    pointer(badge(), "pointercancel");
    fireEvent.keyDown(badge(), { key: "x" });
    fireEvent.keyDown(badge(), { key: "ArrowLeft" });
    tick(100);
    expect(offset()).toBeLessThan(0);
    unmount();
  });

  it("hangs still with reduced motion", () => {
    reduce(true);
    render(
      <Lanyard label="Badge" length={0}>
        me
      </Lanyard>,
    );
    fireEvent.keyDown(badge(), { key: "Enter" });
    expect(offset()).toBe(0);
  });
});

describe("GlassLens", () => {
  const lens = (): HTMLElement => document.querySelector<HTMLElement>(".fx-lens")!;

  it("jumps to the first position and follows after that", () => {
    const move = vi.fn();
    const { unmount } = render(
      <GlassLens size={100} onPointerMove={move} data-testid="area">
        text
      </GlassLens>,
    );
    const area = screen.getByTestId("area");
    pointer(area, "pointermove", { x: 50, y: 50 });
    expect(lens().style.transform).toContain("translate(0px, 0px)");
    pointer(area, "pointermove", { x: 150, y: 50 });
    tick(32);
    expect(lens().style.transform).not.toContain("translate(0px, 0px)");
    tick(2000);
    expect(move).toHaveBeenCalledTimes(2);
    unmount();
  });

  it("does not trail with reduced motion", () => {
    reduce(true);
    render(<GlassLens data-testid="area">text</GlassLens>);
    pointer(screen.getByTestId("area"), "pointermove", { x: 55, y: 55 });
    pointer(screen.getByTestId("area"), "pointermove", { x: 155, y: 55 });
    expect(lens().style.transform).toContain("translate(100px, 0px)");
  });
});
