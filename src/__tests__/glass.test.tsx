import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { glassMap } from "../web/display/glassMap.js";
import { GlassSurface } from "../web/display/GlassSurface.js";

const pane = (container: HTMLElement) => container.firstElementChild as HTMLElement;

describe("GlassSurface", () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, "userAgentData");
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  const chromium = () => Object.defineProperty(navigator, "userAgentData", { value: {}, configurable: true });

  it("is plain frosted glass where the backdrop cannot be bent", () => {
    const { container } = render(<GlassSurface className="x" style={{ width: 10 }}>Text</GlassSurface>);
    expect(pane(container)).toHaveClass("glass", "x");
    expect(container.querySelector("filter")).toBeNull();
    expect(pane(container).style.borderRadius).toBe("24px");
  });

  it("builds a lens filter for its size and follows resizes", () => {
    chromium();
    let width = 200;
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(() => width);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(100);
    let resize = (): void => undefined;
    const disconnect = vi.fn();
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: () => void) { resize = callback; }
      observe(): void {}
      disconnect = disconnect;
    });
    const view = render(<GlassSurface radius={8} depth={40}>Text</GlassSurface>);
    const id = view.container.querySelector("filter")!.id;
    expect(pane(view.container)).toHaveClass("glass-lens");
    expect(pane(view.container).style.backdropFilter).toContain(`url(#${id})`);
    expect(view.container.querySelector("feDisplacementMap")).toHaveAttribute("scale", "-40");
    width = 300;
    act(() => resize());
    expect(view.container.querySelector("feImage")).toHaveAttribute("width", "300");
    view.unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it("works without ResizeObserver", () => {
    chromium();
    vi.stubGlobal("ResizeObserver", undefined);
    const view = render(<GlassSurface>Text</GlassSurface>);
    expect(view.container.querySelector("filter")).not.toBeNull();
    view.unmount();
  });

  it("keeps the rim inside small panes", () => {
    expect(decodeURIComponent(glassMap(40, 24, 4))).toContain('x="6" y="6" width="28" height="12"');
  });
});
