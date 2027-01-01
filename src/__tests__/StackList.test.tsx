import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StackList } from "../web/layout/StackList.js";
import { moveBlock, shiftBlock } from "../shared/stackOrder.js";

function Harness({ picked = [] as string[] }) {
  const [order, setOrder] = useState(["a", "b", "c", "d"]);
  const [selected, setSelected] = useState(picked);
  return (
    <StackList
      className="x"
      label="Titel"
      items={order.map((id) => ({ id, label: id.toUpperCase(), content: `Titel ${id}` }))}
      selected={selected}
      onSelectedChange={setSelected}
      onReorder={setOrder}
    />
  );
}
const order = () => [...document.querySelectorAll(".stack-row:not(.flip-ghost)")].map((row) => row.getAttribute("data-id")).join("");
const handle = (name: string) => screen.getByRole("button", { name: new RegExp(`^${name} ziehen`), hidden: true });

describe("moveBlock and shiftBlock", () => {
  it("gathers the moving ids and stays within the list", () => {
    expect(moveBlock(["a", "b", "c", "d"], ["d", "b"], 0)).toEqual(["b", "d", "a", "c"]);
    expect(moveBlock(["a", "b"], ["a"], 9)).toEqual(["b", "a"]);
    expect(shiftBlock(["a", "b", "c"], ["a"], -1)).toEqual(["a", "b", "c"]);
    expect(shiftBlock(["a", "b", "c"], ["b"], 1)).toEqual(["a", "c", "b"]);
    expect(shiftBlock(["a"], ["x"], 1)).toEqual(["a"]);
  });
});

describe("StackList", () => {
  beforeEach(() => {
    // rows of 40px, stacked in document order
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const rows = [...document.querySelectorAll(".stack-row:not([hidden])")];
      return { top: rows.indexOf(this) * 40, height: 40, left: 0, width: 100 } as DOMRect;
    });
  });
  afterEach(() => void vi.restoreAllMocks());

  it("drags the picked rows as one stack with a count and drops them", () => {
    render(<Harness picked={["a", "b"]} />);
    fireEvent.pointerDown(handle("A"), { button: 0, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(handle("A"), { clientX: 2, clientY: 2 });
    expect(document.querySelector(".stack-preview")).toBeNull();
    fireEvent.pointerMove(handle("A"), { clientX: 0, clientY: 30 });
    expect(document.querySelector(".stack-count")).toHaveTextContent("2");
    expect(document.querySelectorAll(".stack-row[hidden]")).toHaveLength(2);
    fireEvent.pointerMove(handle("A"), { clientX: 0, clientY: 500 });
    fireEvent.pointerUp(handle("A"));
    expect(order()).toBe("cdab");
    expect(screen.getAllByRole("status").at(-1)).toHaveTextContent("2 Einträge an Position 3 verschoben");
  });

  it("drags a single unpicked row, and cancels by pointer or Escape", () => {
    render(<Harness />);
    const drag = (y: number) => {
      fireEvent.pointerDown(handle("C"), { button: 0, clientX: 0, clientY: 100 });
      fireEvent.pointerMove(handle("C"), { clientX: 0, clientY: y });
    };
    drag(0);
    expect(document.querySelector(".stack-count")).toBeNull();
    fireEvent.pointerCancel(handle("C"));
    drag(0);
    fireEvent.keyDown(handle("C"), { key: "Escape" });
    fireEvent.pointerUp(handle("C"));
    expect(order()).toBe("abcd");
    drag(0);
    fireEvent.pointerUp(handle("C"));
    expect(order()).toBe("cabd");
  });

  it("works without a class of its own", () => {
    const view = render(<StackList label="L" items={[]} selected={[]} onSelectedChange={vi.fn()} onReorder={vi.fn()} />);
    expect(view.container.firstElementChild!.className).toBe("stack-list");
  });

  it("ignores plain clicks, the secondary button and stray moves", () => {
    render(<Harness />);
    fireEvent.pointerMove(handle("A"), { clientY: 90 });
    fireEvent.pointerDown(handle("A"), { button: 2 });
    fireEvent.pointerDown(handle("A"), { button: 0 });
    fireEvent.pointerUp(handle("A"));
    fireEvent.keyDown(handle("A"), { key: "ArrowDown" });
    fireEvent.keyDown(handle("A"), { key: "Escape" });
    expect(order()).toBe("abcd");
  });

  it("moves without dragging: Alt and arrows, or the buttons of the bar", () => {
    render(<Harness />);
    fireEvent.keyDown(handle("B"), { key: "ArrowDown", altKey: true });
    expect(order()).toBe("acbd");
    fireEvent.keyDown(handle("B"), { key: "ArrowUp", altKey: true });
    expect(order()).toBe("abcd");
    fireEvent.keyDown(handle("A"), { key: "ArrowUp", altKey: true });
    expect(order()).toBe("abcd");
    fireEvent.click(screen.getByRole("checkbox", { name: "D wählen" }));
    fireEvent.click(screen.getByRole("button", { name: "Nach oben" }));
    expect(order()).toBe("abdc");
    fireEvent.click(screen.getByRole("button", { name: "Nach unten" }));
    expect(order()).toBe("abcd");
    fireEvent.click(screen.getByRole("button", { name: "Auswahl aufheben" }));
    expect(screen.queryByRole("button", { name: "Nach oben" })).toBeNull();
  });
});
