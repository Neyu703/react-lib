import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SwipeRow } from "../web/layout/SwipeRow.js";

const setup = () => {
  const archive = vi.fn();
  const view = render(
    <SwipeRow className="x" actions={[{ label: "Archiv", onSelect: archive }, { label: "Löschen", onSelect: vi.fn(), tone: "danger" }]}>
      Zeile
    </SwipeRow>,
  );
  const row = view.container.querySelector<HTMLElement>(".swipe-row")!;
  const content = view.container.querySelector<HTMLElement>(".swipe-row-content")!;
  return { row, content, archive };
};
const at = (content: HTMLElement, type: "pointerDown" | "pointerMove" | "pointerUp" | "pointerCancel", x: number, time: number, y = 0) => {
  const event = new PointerEvent(type.toLowerCase(), { bubbles: true, clientX: x, clientY: y, button: 0 });
  Object.defineProperty(event, "timeStamp", { value: time });
  fireEvent(content, event);
};

describe("SwipeRow", () => {
  beforeEach(() => void vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(100));
  afterEach(() => void vi.restoreAllMocks());

  it("follows the finger and snaps open past the half, shut below it", () => {
    const { row, content } = setup();
    at(content, "pointerDown", 200, 0);
    at(content, "pointerMove", 195, 10);
    expect(row).not.toHaveAttribute("data-dragging");
    at(content, "pointerMove", 130, 500);
    at(content, "pointerMove", 125, 600);
    at(content, "pointerMove", 0, 700);
    // past the actions (100px) only a part of the pull counts
    expect(content.style.marginInlineEnd).toBe("130px");
    at(content, "pointerMove", 125, 800);
    expect(row).toHaveAttribute("data-dragging");
    at(content, "pointerUp", 130, 1000);
    expect(row).toHaveAttribute("data-open");
    at(content, "pointerDown", 100, 0);
    at(content, "pointerMove", 180, 500);
    at(content, "pointerCancel", 180, 1000);
    expect(row).not.toHaveAttribute("data-open");
  });

  it("decides a flick by its direction and leaves vertical scrolling alone", () => {
    const { row, content } = setup();
    at(content, "pointerDown", 200, 0);
    at(content, "pointerMove", 180, 100);
    at(content, "pointerUp", 100, 110);
    expect(row).toHaveAttribute("data-open");
    at(content, "pointerDown", 100, 0);
    at(content, "pointerMove", 80, 10, 60);
    at(content, "pointerUp", 80, 20, 60);
    expect(row).toHaveAttribute("data-open");
    fireEvent.pointerDown(content, { button: 2 });
    fireEvent.pointerMove(content, { clientX: 500 });
    expect(row).not.toHaveAttribute("data-dragging");
  });

  it("mirrors in right-to-left layouts", () => {
    const { row, content } = setup();
    vi.spyOn(window, "getComputedStyle").mockReturnValue({ direction: "rtl" } as CSSStyleDeclaration);
    at(content, "pointerDown", 100, 0);
    at(content, "pointerMove", 180, 500);
    at(content, "pointerUp", 180, 1000);
    expect(row).toHaveAttribute("data-open");
  });

  it("works without a class of its own", () => {
    const view = render(<SwipeRow actions={[]}>Zeile</SwipeRow>);
    expect(view.container.firstElementChild!.className).toBe("swipe-row");
  });

  it("opens by button, runs an action and closes with Escape", () => {
    const { row, archive } = setup();
    const toggle = screen.getByRole("button", { name: "Aktionen" });
    fireEvent.keyDown(toggle, { key: "Escape" });
    fireEvent.click(toggle);
    expect(row).toHaveAttribute("data-open");
    fireEvent.click(screen.getByText("Archiv"));
    expect(archive).toHaveBeenCalled();
    expect(row).not.toHaveAttribute("data-open");
    fireEvent.click(toggle);
    fireEvent.keyDown(toggle, { key: "Escape" });
    expect(row).not.toHaveAttribute("data-open");
  });
});
