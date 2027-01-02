import { act, fireEvent, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Tabs } from "../../../modules/tabs/index.js";
import { renderWithLibStore } from "../../../testing/index.js";

const TABS = [
  { id: "a", label: "A" },
  { id: "b", label: "B" },
];

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
    return this.dataset.tab === "b" ? 100 : 0;
  });
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(80);
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300);
});
afterEach(() => {
  vi.restoreAllMocks();
});

const mark = (container: HTMLElement): HTMLElement => container.querySelector<HTMLElement>(".tabs-indicator")!;

describe("Tabs slide='elastic'", () => {
  it("places both edges and names the direction of travel", () => {
    const { container } = renderWithLibStore(<Tabs group="g" tabs={TABS} label="L" slide="elastic" />);
    expect(screen.getByRole("tablist")).toHaveClass("tabs-slide", "tabs-elastic");
    expect(mark(container).style.left).toBe("0px");
    expect(mark(container).style.right).toBe("220px");
    act(() => {
      fireEvent.click(screen.getByRole("tab", { name: "B" }));
    });
    expect(mark(container).style.left).toBe("100px");
    expect(mark(container).style.right).toBe("120px");
    expect(mark(container).dataset.dir).toBe("forward");
    fireEvent.click(screen.getByRole("tab", { name: "A" }));
    expect(mark(container).dataset.dir).toBe("back");
  });

  it("keeps the direction when nothing moved", () => {
    const view = renderWithLibStore(<Tabs group="g" tabs={TABS} label="L" slide="elastic" />);
    fireEvent.click(screen.getByRole("tab", { name: "B" }));
    view.rerender(<Tabs group="g" tabs={TABS} label="other" slide="elastic" />);
    expect(mark(view.container).dataset.dir).toBe("forward");
  });

  it("keeps the plain slide on width and transform", () => {
    const { container } = renderWithLibStore(<Tabs group="g" tabs={TABS} label="L" slide />);
    expect(screen.getByRole("tablist")).not.toHaveClass("tabs-elastic");
    expect(mark(container).style.width).toBe("80px");
    expect(mark(container).style.left).toBe("");
  });

  it("collapses the mark when no tab can be selected", () => {
    const { container } = renderWithLibStore(<Tabs group="g" tabs={[]} label="L" slide="elastic" />);
    expect(mark(container).style.left).toBe("0px");
    expect(mark(container).style.right).toBe("300px");
  });

  it("has no mark on a vertical bar", () => {
    const { container } = renderWithLibStore(<Tabs group="g" tabs={TABS} label="L" slide="elastic" orientation="vertical" />);
    expect(mark(container)).toBeNull();
  });
});
