import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SCENES, sceneOf, sceneOfDay, ShaderBackground } from "../backgrounds/index.js";
import { finish, hexToRgb } from "../backgrounds/renderer.js";

function fakeGl(linked = true) {
  const lose = vi.fn();
  const gl = {
    createProgram: () => ({}),
    createShader: () => ({}),
    shaderSource: vi.fn(),
    compileShader: vi.fn(),
    attachShader: vi.fn(),
    linkProgram: vi.fn(),
    getProgramParameter: () => linked,
    getProgramInfoLog: () => "broken",
    useProgram: vi.fn(),
    getUniformLocation: (_: unknown, name: string) => name,
    uniform1f: vi.fn(),
    uniform2f: vi.fn(),
    uniform3f: vi.fn(),
    drawArrays: vi.fn(),
    createTexture: () => ({}),
    bindTexture: vi.fn(),
    pixelStorei: vi.fn(),
    texImage2D: vi.fn(),
    texParameteri: vi.fn(),
    viewport: vi.fn(),
    getExtension: (): { loseContext: () => void } | null => ({ loseContext: lose }),
  };
  return { gl, lose };
}

let frames: Map<number, FrameRequestCallback>;
let motion: { matches: boolean; listener?: () => void };
let sight: (entries: { isIntersecting: boolean }[]) => void;
let resize: () => void;
let hidden: boolean;
let size: number;
let context: ReturnType<typeof fakeGl> | null;

const step = (now: number) => {
  const due = [...frames.values()];
  frames.clear();
  due.forEach((frame) => frame(now));
};
const last = (spy: ReturnType<typeof vi.fn>, name: string) =>
  spy.mock.calls.filter((call) => call[0] === name).at(-1);

beforeEach(() => {
  frames = new Map();
  motion = { matches: false };
  hidden = false;
  size = 200;
  context = fakeGl();
  let id = 0;
  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => {
    frames.set(++id, frame);
    return id;
  });
  vi.stubGlobal("cancelAnimationFrame", (handle: number) => void frames.delete(handle));
  vi.stubGlobal("matchMedia", () => ({
    get matches() {
      return motion.matches;
    },
    addEventListener: (_: string, listener: () => void) => (motion.listener = listener),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: typeof sight) {
        sight = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.spyOn(document, "hidden", "get").mockImplementation(() => hidden);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    () => (context?.gl ?? null) as never,
  );
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => size);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(() => size);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    () => ({ left: 0, top: 0, width: size, height: size }) as DOMRect,
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("scenes", () => {
  it("offers 44 scenes with three colours, unique ids and unique looks", () => {
    expect(new Set(SCENES.map((scene) => scene.id)).size).toBe(44);
    for (const scene of SCENES) {
      expect(scene.colors).toHaveLength(3);
      expect(new Set(scene.variants).size).toBe(scene.variants?.length ?? 0);
    }
    expect(sceneOf("silk").label).toBe("Seide");
  });

  it("changes the scene every day and repeats after all of them", () => {
    const day = (n: number) => sceneOfDay(new Date(2026, 0, n, 23, 59)).id;
    expect(day(1)).not.toBe(day(2));
    expect(day(1)).toBe(day(45));
    expect(sceneOfDay(new Date(2026, 0, 1, 0, 1)).id).toBe(day(1));
  });

  it("wraps every scene's main so intensity and paper work everywhere", () => {
    for (const { fragment } of SCENES) {
      const source = finish(fragment);
      expect(source.match(/void main\(\)/g)).toHaveLength(1);
      expect(source).toContain("void scene()");
    }
  });

  it("reads hex colours and turns nonsense into black", () => {
    expect(hexToRgb(" #ff0033 ")).toEqual([1, 0, 0.2]);
    expect(hexToRgb("red")).toEqual([0, 0, 0]);
  });
});

describe("ShaderBackground", () => {
  it("draws at the chosen scale, follows the pointer and keeps to the frame rate", () => {
    const view = render(<ShaderBackground scene="aurora" fps={30} renderScale={0.5} />);
    const canvas = view.container.querySelector("canvas") as HTMLCanvasElement;
    const { gl } = context!;
    expect(canvas.width).toBe(100);
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 200, clientY: 0 }));
    const drawn = gl.drawArrays.mock.calls.length;
    step(1000);
    step(1010);
    expect(gl.drawArrays.mock.calls.length).toBe(drawn + 1);
    expect(last(gl.uniform2f, "uPointer")![1]).toBeGreaterThan(0.5);
    expect(last(gl.uniform1f, "uTime")![1]).toBeCloseTo(0.1);
  });

  it("caps the canvas size and ignores the pointer over an empty box", () => {
    size = 4000;
    const view = render(<ShaderBackground scene="silk" renderScale={1} />);
    const canvas = view.container.querySelector("canvas") as HTMLCanvasElement;
    expect(canvas.width * canvas.height).toBeLessThanOrEqual(2_001_000);
    size = 0;
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 5, clientY: 5 }));
    resize();
    expect(canvas.width).toBe(1);
    step(1000);
    expect(last(context!.gl.uniform2f, "uPointer")!.slice(1)).toEqual([0.5, 0.5]);
  });

  it("stops while hidden, off screen or paused", () => {
    const view = render(<ShaderBackground scene="contour" />);
    hidden = true;
    document.dispatchEvent(new Event("visibilitychange"));
    expect(frames.size).toBe(0);
    hidden = false;
    document.dispatchEvent(new Event("visibilitychange"));
    expect(frames.size).toBe(1);
    sight([{ isIntersecting: false }]);
    expect(frames.size).toBe(0);
    sight([{ isIntersecting: true }]);
    view.rerender(<ShaderBackground scene="contour" paused />);
    expect(frames.size).toBe(0);
  });

  it("stands still with reduced motion", () => {
    motion.matches = true;
    render(<ShaderBackground scene="starfield" />);
    expect(frames.size).toBe(0);
    expect(last(context!.gl.uniform1f, "uTime")![1]).toBe(12);
    motion.matches = false;
    motion.listener!();
    expect(frames.size).toBe(1);
  });

  it("applies new settings without a new canvas and releases the context", () => {
    const view = render(<ShaderBackground scene="horizon" />);
    const canvas = view.container.querySelector("canvas");
    view.rerender(
      <ShaderBackground
        scene="horizon"
        colors={["#000000", "#ff0000", "#0000ff"]}
        renderScale={1}
        interactive={false}
        speed={2}
      />,
    );
    expect(view.container.querySelector("canvas")).toBe(canvas);
    expect(last(context!.gl.uniform3f, "uAccent")!.slice(1)).toEqual([1, 0, 0]);
    window.dispatchEvent(new MouseEvent("pointermove", { clientX: 200, clientY: 0 }));
    step(1000);
    expect(last(context!.gl.uniform2f, "uPointer")!.slice(1)).toEqual([0.5, 0.5]);
    const { lose } = context!;
    view.unmount();
    expect(lose).toHaveBeenCalled();
    expect(frames.size).toBe(0);
  });

  it("copes with a driver that cannot release its context", () => {
    context!.gl.getExtension = () => null;
    const view = render(<ShaderBackground scene="horizon" />);
    expect(() => view.unmount()).not.toThrow();
  });

  it("passes the chosen look and intensity on, and clamps them", () => {
    const view = render(<ShaderBackground scene="grid" />);
    const { gl } = context!;
    const value = (name: string) => last(gl.uniform1f, name)![1];
    expect([value("uVariant"), value("uIntensity")]).toEqual([0, 1]);
    view.rerender(<ShaderBackground scene="grid" variant="scan" intensity={4} />);
    expect([value("uVariant"), value("uIntensity")]).toEqual([2, 1]);
    view.rerender(<ShaderBackground scene="grid" variant="nope" intensity={-1} />);
    expect([value("uVariant"), value("uIntensity")]).toEqual([0, 0]);
  });

  it("draws on black and hands over the paper colour for a light ground", () => {
    const view = render(<ShaderBackground scene="dots" colors={["#ffffff", "#ff0000", "#0000ff"]} />);
    const { gl } = context!;
    expect(last(gl.uniform1f, "uLight")![1]).toBe(1);
    expect(last(gl.uniform3f, "uBase")!.slice(1)).toEqual([0, 0, 0]);
    expect(last(gl.uniform3f, "uPaper")!.slice(1)).toEqual([1, 1, 1]);
    view.rerender(<ShaderBackground scene="dots" />);
    expect(last(gl.uniform1f, "uLight")![1]).toBe(0);
  });

  it("waits out a lost context and builds itself again", () => {
    const view = render(<ShaderBackground scene="orb" />);
    const canvas = view.container.querySelector("canvas") as HTMLCanvasElement;
    const { gl } = context!;
    const lost = new Event("webglcontextlost", { cancelable: true });
    canvas.dispatchEvent(lost);
    expect(lost.defaultPrevented).toBe(true);
    expect(frames.size).toBe(0);
    const drawn = gl.drawArrays.mock.calls.length;
    view.rerender(<ShaderBackground scene="orb" speed={2} />);
    expect(gl.drawArrays.mock.calls.length).toBe(drawn);
    canvas.dispatchEvent(new Event("webglcontextrestored"));
    expect(gl.linkProgram).toHaveBeenCalledTimes(2);
    expect(gl.drawArrays.mock.calls.length).toBeGreaterThan(drawn);
    expect(frames.size).toBe(1);
  });

  it("shows a still gradient and reports why without WebGL2 or with a broken shader", () => {
    const onError = vi.fn();
    context = null;
    const view = render(<ShaderBackground scene="horizon" onError={onError} />);
    expect(view.container.querySelector("canvas")).toBeNull();
    expect((view.container.firstChild as HTMLElement).getAttribute("style")).toContain("background");
    expect(onError.mock.calls[0]![0].message).toContain("WebGL2");
    context = fakeGl(false);
    view.rerender(<ShaderBackground scene="silk" onError={onError} />);
    expect(onError.mock.calls[1]![0].message).toContain("broken");
    view.unmount();
    expect(() => render(<ShaderBackground scene="silk" />)).not.toThrow();
  });
});

describe("presses and pictures", () => {
  const press = (x: number, y: number) =>
    window.dispatchEvent(new MouseEvent("pointerdown", { clientX: x, clientY: y }));

  it("remembers the last four presses inside the box and lets them age", () => {
    render(<ShaderBackground scene="dither" variant="blast" fps={60} />);
    const { gl } = context!;
    press(500, 10);
    step(1000);
    expect(last(gl.uniform3f, "uClick0")![3]).toBeGreaterThan(900);
    for (const x of [20, 40, 60, 80, 100]) press(x, 50);
    step(1100);
    expect(last(gl.uniform3f, "uClick0")!.slice(1, 3)).toEqual([0.5, 0.75]);
    expect(last(gl.uniform3f, "uClick1")![3]).toBeCloseTo(0.1);
    step(1200);
    expect(last(gl.uniform3f, "uClick1")![3]).toBeCloseTo(0.2);
  });

  it("speeds up while pressed and eases back after release", () => {
    render(<ShaderBackground scene="hyperspeed" />);
    const { gl } = context!;
    const value = (name: string) => last(gl.uniform1f, name)![1] as number;
    press(10, 10);
    step(1000);
    step(1100);
    const held = value("uPress");
    expect(held).toBeGreaterThan(0);
    expect(value("uTravel")).toBeGreaterThan(value("uTime"));
    window.dispatchEvent(new Event("pointerup"));
    step(1200);
    expect(value("uPress")).toBeLessThan(held);
    window.dispatchEvent(new Event("pointercancel"));
  });

  it("ignores presses when not interactive and stands still with reduced motion", () => {
    motion.matches = true;
    render(<ShaderBackground scene="hyperspeed" interactive={false} />);
    press(10, 10);
    expect(last(context!.gl.uniform1f, "uTravel")![1]).toBe(12);
    expect(last(context!.gl.uniform3f, "uClick0")![3]).toBe(1000);
  });

  it("loads the picture, forgets a stale one and uploads it again after a lost context", () => {
    const images: { onload?: () => void; src?: string; width: number; height: number }[] = [];
    vi.stubGlobal(
      "Image",
      class {
        width = 400;
        height = 200;
        constructor() {
          images.push(this);
        }
      },
    );
    const view = render(<ShaderBackground scene="grid" image="a.png" />);
    const { gl } = context!;
    const has = () => last(gl.uniform1f, "uHasImage")![1];
    expect(has()).toBe(0);
    view.rerender(<ShaderBackground scene="grid" image="b.png" />);
    images[0]!.onload!();
    expect(gl.texImage2D).not.toHaveBeenCalled();
    images[1]!.onload!();
    expect([has(), last(gl.uniform1f, "uImageAspect")![1]]).toEqual([1, 2]);
    const canvas = view.container.querySelector("canvas") as HTMLCanvasElement;
    canvas.dispatchEvent(new Event("webglcontextlost", { cancelable: true }));
    images[1]!.onload!();
    expect(gl.texImage2D).toHaveBeenCalledTimes(1);
    canvas.dispatchEvent(new Event("webglcontextrestored"));
    expect(gl.texImage2D).toHaveBeenCalledTimes(2);
    view.rerender(<ShaderBackground scene="grid" />);
    expect(has()).toBe(0);
  });
});
