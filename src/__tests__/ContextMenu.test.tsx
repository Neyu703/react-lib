import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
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
    // it still grows out of the click point
    expect(menu.style.transformOrigin).toBe("700px 600px");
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

describe("ContextMenu keyboard", () => {
  const withItems = (onClose = vi.fn()) =>
    render(
      <ContextMenu x={0} y={0} onClose={onClose}>
        <button role="menuitem">Eins</button>
        <button role="menuitem" disabled>Gesperrt</button>
        <button role="menuitem" hidden>Versteckt</button>
        <ContextMenuSeparator />
        <button role="menuitem">Zwei</button>
        <button role="menuitem">Drei</button>
      </ContextMenu>,
    );

  it("takes the focus when it opens", () => {
    withItems();
    expect(screen.getByRole("menu")).toHaveFocus();
  });

  it("moves between the enabled items with the arrow keys and wraps around", () => {
    withItems();
    const menu = screen.getByRole("menu");
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Eins" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Zwei" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: "ArrowDown" });
    fireEvent.keyDown(document.activeElement as Element, { key: "ArrowDown" });
    expect(screen.getByRole("menuitem", { name: "Eins" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: "ArrowUp" });
    expect(screen.getByRole("menuitem", { name: "Drei" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: "ArrowUp" });
    expect(screen.getByRole("menuitem", { name: "Zwei" })).toHaveFocus();
  });

  it("jumps to the first and last item with Home and End and starts at the last one with ArrowUp", () => {
    withItems();
    const menu = screen.getByRole("menu");
    fireEvent.keyDown(menu, { key: "ArrowUp" });
    expect(screen.getByRole("menuitem", { name: "Drei" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: "Home" });
    expect(screen.getByRole("menuitem", { name: "Eins" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement as Element, { key: "End" });
    expect(screen.getByRole("menuitem", { name: "Drei" })).toHaveFocus();
  });

  it("ignores other keys, handles a menu without enabled items and closes on Tab", () => {
    const onClose = vi.fn();
    render(
      <ContextMenu x={0} y={0} onClose={onClose}>
        <button role="menuitem" disabled>Nur gesperrt</button>
      </ContextMenu>,
    );
    const menu = screen.getByRole("menu");
    expect(fireEvent.keyDown(menu, { key: "ArrowDown" })).toBe(true);
    expect(menu).toHaveFocus();
    fireEvent.keyDown(menu, { key: "a" });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(menu, { key: "Tab" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("presses the focused item with Enter and returns the focus to the opener when it closes", async () => {
    const chosen = vi.fn();
    function Host() {
      const [shown, setShown] = useState(false);
      return (
        <>
          <button onClick={() => setShown(true)}>Auslöser</button>
          {shown ? (
            <ContextMenu x={0} y={0} onClose={() => setShown(false)}>
              <button role="menuitem" onClick={chosen}>Wählen</button>
            </ContextMenu>
          ) : null}
        </>
      );
    }
    render(<Host />);
    const opener = screen.getByRole("button", { name: "Auslöser" });
    opener.focus();
    fireEvent.click(opener);
    expect(screen.getByRole("menu")).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(chosen).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(opener).toHaveFocus();
  });

  it("does not steal the focus back when the user moved it elsewhere", () => {
    function Host() {
      const [shown, setShown] = useState(true);
      return (
        <>
          <button>Auslöser</button>
          <input aria-label="Woanders" />
          {shown ? (
            <ContextMenu x={0} y={0} onClose={() => setShown(false)}>
              <button role="menuitem">Eins</button>
            </ContextMenu>
          ) : null}
        </>
      );
    }
    render(<Host />);
    const elsewhere = screen.getByLabelText("Woanders");
    elsewhere.focus();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(elsewhere).toHaveFocus();
  });
});

describe("ContextMenu name and Escape", () => {
  it("is named by its title, with an own id when the app gives none", () => {
    render(
      <ContextMenu x={0} y={0} onClose={vi.fn()} title="Eintrag">
        <button role="menuitem">Eins</button>
      </ContextMenu>,
    );
    expect(screen.getByRole("menu")).toHaveAccessibleName("Eintrag");
  });

  it("keeps Escape to itself, so a surrounding dialog stays open", () => {
    const outer = vi.fn();
    document.addEventListener("keydown", outer);
    const onClose = open();
    expect(fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" })).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
    document.removeEventListener("keydown", outer);
  });
});
