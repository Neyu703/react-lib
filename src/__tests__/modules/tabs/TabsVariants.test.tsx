import { act, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tabs, type TabsProps } from "../../../modules/tabs/index.js";
import { renderWithLibStore } from "../../../testing/index.js";

const tabs = [{ id: "a", label: "A" }, { id: "b", label: "B" }];
const setup = (props: Partial<TabsProps>) => renderWithLibStore(<Tabs group="g" label="L" tabs={tabs} {...props} />);

describe("Tabs variants", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("marks the folder variant only for horizontal bars", () => {
    setup({ variant: "folder", className: "x" });
    expect(screen.getByRole("tablist")).toHaveClass("tabs-folder", "tabs-slide", "x");
    expect(screen.getByRole("tablist").querySelector(".tabs-indicator")).not.toBeNull();
    setup({ variant: "folder", orientation: "vertical", slide: true });
    expect(screen.getAllByRole("tablist")[1]!.className).toBe("tabs");
  });

  it("places the indicator under the selected tab and follows resizes", () => {
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(50);
    vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockReturnValue(7);
    let resize = (): void => undefined;
    const disconnect = vi.fn();
    vi.stubGlobal("ResizeObserver", class {
      constructor(callback: () => void) { resize = callback; }
      observe(): void {}
      disconnect = disconnect;
    });
    vi.stubGlobal("requestAnimationFrame", (callback: () => void) => { callback(); return 1; });
    const view = setup({ slide: true });
    const mark = view.container.querySelector<HTMLElement>(".tabs-indicator")!;
    expect(mark.style.width).toBe("50px");
    expect(mark.style.transform).toBe("translateX(7px)");
    expect(mark).toHaveAttribute("data-ready");
    act(() => resize());
    view.unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it("copes without ResizeObserver and without any enabled tab", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    const view = setup({ slide: true, tabs: [{ id: "a", label: "A", disabled: true }] });
    const mark = view.container.querySelector<HTMLElement>(".tabs-indicator")!;
    expect(mark.style.width).toBe("0px");
    view.unmount();
  });
});
