import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AnimatedList, ArcSlider, ElasticSlider, FlowingMenu, GlidingNav, OptionArc, RevealMenu } from "../fx/index.js";
import { pointer, reduce, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

const places = ["One", "Two", "Three"].map((label) => ({ id: label, label }));
const key = (element: Element, name: string): boolean => fireEvent.keyDown(element, { key: name });

describe("menus", () => {
  it("moves the marker of a navigation and pops bubbles", () => {
    let measure = (): void => undefined;
    const disconnect = vi.fn();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          measure = callback;
        }
        observe = vi.fn();
        disconnect = disconnect;
      },
    );
    const onSelect = vi.fn();
    const { container, rerender, unmount } = render(
      <GlidingNav label="Main" variant="goo" entries={places} active="One" onSelect={onSelect} />,
    );
    measure();
    fireEvent.click(screen.getByRole("button", { name: "One" }));
    expect(onSelect).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Two" }));
    expect(onSelect).toHaveBeenCalledWith("Two");
    expect(container.querySelectorAll(".fx-nav-bubbles i")).toHaveLength(6);
    rerender(<GlidingNav label="Main" entries={places} active="nothing" onSelect={onSelect} />);
    expect(container.querySelector<HTMLElement>(".fx-nav-marker")!.style.width).toBe("0px");
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it("measures the marker without a ResizeObserver", () => {
    render(<GlidingNav label="Plain" entries={places} active="One" onSelect={() => undefined} />);
    expect(screen.getByRole("button", { name: "One" })).toHaveAttribute("aria-current", "page");
  });

  it("opens and closes a menu by its button, Escape and outside clicks", () => {
    const onSelect = vi.fn();
    render(<RevealMenu label="Menu" entries={[{ id: "a", label: "Go", detail: "there", onSelect }]} />);
    const toggle = screen.getByRole("button", { name: "Menu" });
    const open = (): string => toggle.getAttribute("aria-expanded")!;
    fireEvent.click(toggle);
    fireEvent.click(toggle);
    expect(open()).toBe("false");
    fireEvent.click(toggle);
    screen.getByRole("button", { name: /Go/ }).focus();
    key(document.body, "Escape");
    expect(open()).toBe("false");
    expect(toggle).toHaveFocus();
    fireEvent.click(toggle);
    toggle.blur();
    fireEvent.pointerDown(document.body);
    expect(open()).toBe("false");
    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole("button", { name: /Go/ }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(open()).toBe("false");
  });

  it("renders a menu entry without detail", () => {
    render(<RevealMenu label="Menu" variant="bubble" entries={[{ id: "a", label: "Plain", onSelect: () => undefined }]} />);
    expect(document.querySelector("small")).toBeNull();
  });

  it("brings the band in from the side of the pointer", () => {
    const onSelect = vi.fn();
    render(
      <FlowingMenu
        label="Pages"
        entries={[
          { id: "a", label: "Home", detail: "start", onSelect },
          { id: "b", label: "Team", onSelect },
        ]}
      />,
    );
    const home = screen.getByRole("button", { name: "Home" });
    home.getBoundingClientRect = () => new DOMRect(0, 0, 100, 50);
    pointer(home, "pointerover", { y: 5 });
    expect(home.style.getPropertyValue("--fx-from")).toBe("-1");
    pointer(home, "pointerout", { y: 45 });
    expect(home.style.getPropertyValue("--fx-from")).toBe("1");
    fireEvent.click(home);
    expect(onSelect).toHaveBeenCalled();
  });

  it("steps through an arc of options", () => {
    const onChange = vi.fn();
    const { rerender, unmount } = render(<OptionArc label="Pick" options={places} value="One" onChange={onChange} />);
    const list = screen.getByRole("listbox", { name: "Pick" });
    key(list, "ArrowUp");
    expect(onChange).not.toHaveBeenCalled();
    key(list, "ArrowDown");
    expect(onChange).toHaveBeenLastCalledWith("Two");
    key(list, "End");
    expect(onChange).toHaveBeenLastCalledWith("Three");
    key(list, "x");
    fireEvent.wheel(list, { deltaY: 100 });
    expect(onChange).toHaveBeenLastCalledWith("Two");
    fireEvent.click(screen.getByRole("option", { name: "Three" }));
    expect(onChange).toHaveBeenLastCalledWith("Three");
    rerender(<OptionArc label="Pick" options={places} value="Two" onChange={onChange} />);
    key(list, "Home");
    onChange.mockClear();
    pointer(list, "pointermove", { y: 0 });
    pointer(list, "pointerdown", { y: 100 });
    pointer(list, "pointermove", { y: 90 });
    pointer(list, "pointermove", { y: 60 });
    expect(onChange).toHaveBeenLastCalledWith("Three");
    for (const end of ["pointerup", "pointercancel", "pointerout"]) {
      pointer(list, "pointerdown", { y: 100 });
      pointer(list, end);
    }
    onChange.mockClear();
    pointer(list, "pointermove", { y: 0 });
    expect(onChange).not.toHaveBeenCalled();
    rerender(<OptionArc label="Pick" options={[]} value="" onChange={onChange} />);
    expect(list).not.toHaveAttribute("aria-activedescendant");
    key(list, "ArrowDown");
    unmount();
  });
});

describe("sliders", () => {
  const drag = (input: HTMLElement, x: number, buttons = 1): void => {
    const event = new MouseEvent("pointermove", { bubbles: true, clientX: x, buttons });
    fireEvent(input, event);
  };

  it("stretches past its ends and reports changes", () => {
    const onChange = vi.fn();
    const { container } = render(
      <ElasticSlider label="Volume" value={50} onChange={onChange} start="-" end="+" format={(n) => `${n}%`} />,
    );
    const input = screen.getByRole("slider", { name: "Volume" });
    const root = container.firstChild as HTMLElement;
    input.getBoundingClientRect = () => new DOMRect(100, 0, 100, 40);
    expect(input).toHaveAttribute("aria-valuetext", "50%");
    fireEvent.change(input, { target: { value: "70" } });
    expect(onChange).toHaveBeenCalledWith(70);
    drag(input, 0, 0);
    expect(root.dataset.pull).toBeUndefined();
    drag(input, 0);
    expect(root.dataset.pull).toBe("start");
    drag(input, 400);
    expect(root.dataset.pull).toBe("end");
    drag(input, 150);
    expect(root.dataset.pull).toBe("");
    pointer(input, "pointerup");
    expect(root.style.getPropertyValue("--fx-pull")).toBe("");
    drag(input, 0);
    pointer(input, "pointercancel");
    expect(root.dataset.pull).toBeUndefined();
  });

  it("does not stretch when liquid, disabled or still", () => {
    const view = (props: { variant?: "liquid"; disabled?: boolean; max?: number }) => (
      <ElasticSlider label="V" value={5} min={5} onChange={() => undefined} {...props} />
    );
    const { container, rerender } = render(view({ variant: "liquid" }));
    const input = screen.getByRole("slider");
    const root = container.firstChild as HTMLElement;
    drag(input, -50);
    rerender(view({ disabled: true, max: 5 }));
    drag(input, -50);
    expect(root).toHaveAttribute("data-disabled");
    reduce(true);
    rerender(view({}));
    drag(input, -50);
    expect(root.dataset.pull).toBeUndefined();
  });

  it("sets a value on the arc by pointer and keys", () => {
    const onChange = vi.fn();
    const { rerender } = render(<ArcSlider label="Heat" value={50} onChange={onChange} step={5} />);
    const slider = screen.getByRole("slider", { name: "Heat" });
    slider.getBoundingClientRect = () => new DOMRect(0, 0, 200, 200);
    pointer(slider, "pointermove", { x: 200, y: 100 });
    expect(onChange).not.toHaveBeenCalled();
    pointer(slider, "pointerdown", { x: 0, y: 100 });
    expect(onChange).toHaveBeenLastCalledWith(15);
    pointer(slider, "pointermove", { x: 200, y: 100 });
    expect(onChange).toHaveBeenLastCalledWith(90);
    pointer(slider, "pointerup");
    pointer(slider, "pointerdown", { x: 100, y: 0 });
    pointer(slider, "pointercancel");
    onChange.mockClear();
    for (const name of ["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft", "PageUp", "PageDown", "Home", "End", "x"]) key(slider, name);
    expect(onChange.mock.calls.map((call) => call[0])).toEqual([55, 55, 45, 45, 100, 0, 0, 100]);
    onChange.mockClear();
    rerender(<ArcSlider label="Heat" value={0} max={0} onChange={onChange} disabled />);
    fireEvent(slider, new MouseEvent("pointerdown", { bubbles: true }));
    key(slider, "ArrowUp");
    expect(onChange).not.toHaveBeenCalled();
    expect(slider).toHaveAttribute("tabindex", "-1");
  });
});

describe("AnimatedList", () => {
  const entries = ["a", "b", "c"].map((id) => ({ id, content: id }));

  it("selects by click and keys and highlights under the pointer", () => {
    const onSelect = vi.fn();
    const { rerender } = render(<AnimatedList label="Rows" entries={entries} selected="b" onSelect={onSelect} />);
    const list = screen.getByRole("listbox", { name: "Rows" });
    const rows = screen.getAllByRole("option");
    expect(rows[0]).toHaveClass("fx-in");
    expect(rows[1]).toHaveAttribute("aria-selected", "true");
    key(list, "ArrowDown");
    key(list, "Enter");
    expect(onSelect).toHaveBeenLastCalledWith("b");
    key(list, "End");
    key(list, " ");
    expect(onSelect).toHaveBeenLastCalledWith("c");
    key(list, "Home");
    key(list, "ArrowUp");
    key(list, "x");
    pointer(rows[2]!, "pointermove");
    expect(rows[2]).toHaveAttribute("data-active");
    fireEvent.click(rows[0]!);
    expect(onSelect).toHaveBeenLastCalledWith("a");
    onSelect.mockClear();
    rerender(<AnimatedList label="Rows" entries={[]} onSelect={onSelect} />);
    key(list, "Enter");
    key(list, "End");
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("shows rows as they scroll into view", () => {
    let report: (entries: { target: Element; isIntersecting: boolean }[]) => void = () => undefined;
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
    const { unmount } = render(<AnimatedList label="Rows" entries={entries} onSelect={() => undefined} />);
    const row = screen.getAllByRole("option")[0]!;
    expect(row).not.toHaveClass("fx-in");
    report([{ target: row, isIntersecting: true }]);
    expect(row).toHaveClass("fx-in");
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});
