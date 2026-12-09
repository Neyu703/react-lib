import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ContextMenu, ContextMenuSeparator } from "../index.js";

const open = (onClose = vi.fn(), x = 40, y = 60) => {
  render(
    <ContextMenu
      x={x}
      y={y}
      onClose={onClose}
      title="Anna · 05.01."
      id="menu"
      titleId="menu-title"
      className="mine"
    >
      <button role="menuitem">Löschen</button>
      <ContextMenuSeparator />
      <button role="menuitem">Tauschen</button>
    </ContextMenu>,
  );
  return onClose;
};

describe("ContextMenu", () => {
  it("shows its title, items and separator at the click position", () => {
    open();
    const menu = screen.getByRole("menu");
    expect(menu).toHaveAttribute("id", "menu");
    expect(menu).toHaveClass("context-menu", "mine");
    expect(document.getElementById("menu-title")).toHaveTextContent("Anna · 05.01.");
    expect(menu.querySelector("hr.context-menu-sep")).not.toBeNull();
    expect(menu.style.left).toBe("40px");
    expect(menu.style.top).toBe("60px");
  });

  it("has no title row without a title", () => {
    render(
      <ContextMenu
        x={0}
        y={0}
        onClose={vi.fn()}
      >
        <button role="menuitem">Eins</button>
      </ContextMenu>,
    );
    expect(document.querySelector(".context-menu-title")).toBeNull();
  });

  it("keeps itself inside the window at the right and bottom edge", () => {
    Object.defineProperty(HTMLElement.prototype, "offsetWidth", { configurable: true, value: 200 });
    Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
      configurable: true,
      value: 100,
    });
    open(vi.fn(), window.innerWidth + 500, window.innerHeight + 500);
    const menu = screen.getByRole("menu");
    expect(menu.style.left).toBe(`${window.innerWidth - 200}px`);
    expect(menu.style.top).toBe(`${window.innerHeight - 100}px`);
    Reflect.deleteProperty(HTMLElement.prototype, "offsetWidth");
    Reflect.deleteProperty(HTMLElement.prototype, "offsetHeight");
  });

  it("closes on a click outside, Escape and when the window loses focus, not on a click inside", async () => {
    const onClose = open();
    await userEvent.click(screen.getByRole("menuitem", { name: "Löschen" }));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(document.body);
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: "Enter" });
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
    fireEvent.blur(window);
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
