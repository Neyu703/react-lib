import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ContextMenu } from "../web/overlays/ContextMenu.js";
import { ContextSubmenu, SUBMENU_REST_MS } from "../web/overlays/ContextSubmenu.js";
import { inSafeTriangle } from "../web/overlays/safeTriangle.js";

const item = (name: string) => screen.queryByRole("menuitem", { name });
const trigger = () => screen.getByRole("menuitem", { name: "Senden" });
const rect = (element: Element, box: Partial<DOMRect>) =>
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue({ left: 0, right: 0, top: 0, bottom: 0, ...box } as DOMRect);

const setup = (onClose = vi.fn(), disabled = false) => {
  render(
    <ContextMenu x={0} y={0} onClose={onClose}>
      <button role="menuitem">Öffnen</button>
      <ContextSubmenu label="Senden" disabled={disabled}>
        <button role="menuitem">E-Mail</button>
        <button role="menuitem">Drucker</button>
      </ContextSubmenu>
    </ContextMenu>,
  );
  return onClose;
};

describe("inSafeTriangle", () => {
  it("accepts points inside in either winding only", () => {
    const [apex, top, bottom] = [{ x: 0, y: 5 }, { x: 10, y: 0 }, { x: 10, y: 10 }];
    expect(inSafeTriangle({ x: 8, y: 5 }, apex, top, bottom)).toBe(true);
    expect(inSafeTriangle({ x: 8, y: 5 }, apex, bottom, top)).toBe(true);
    expect(inSafeTriangle({ x: 1, y: 0 }, apex, top, bottom)).toBe(false);
  });
});

describe("ContextMenu anchor", () => {
  it("leaves clicks on the anchor to the anchor", () => {
    const anchor = document.body.appendChild(document.createElement("button"));
    const onClose = vi.fn();
    render(<ContextMenu x={0} y={0} onClose={onClose} anchorRef={{ current: anchor }}>x</ContextMenu>);
    fireEvent.click(anchor);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(document.body);
    expect(onClose).toHaveBeenCalled();
    anchor.remove();
  });
});

describe("ContextSubmenu", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("opens by click without closing the menu, and by hover with a mouse but not by touch hover", () => {
    const onClose = setup();
    fireEvent.pointerOver(trigger(), { pointerType: "touch" });
    expect(item("E-Mail")).toBeNull();
    fireEvent.click(trigger());
    expect(item("E-Mail")).not.toBeNull();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("opens by hover", () => {
    setup();
    fireEvent.pointerOver(trigger(), { pointerType: "mouse" });
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
  });

  it("moves through the submenu by keyboard, keeps the parent's arrows out of it and closes one level", () => {
    const onClose = setup();
    trigger().focus();
    fireEvent.keyDown(trigger(), { key: "x" });
    fireEvent.keyDown(trigger(), { key: "ArrowRight" });
    expect(item("E-Mail")).toHaveFocus();
    for (const [key, name] of [["ArrowDown", "Drucker"], ["ArrowDown", "E-Mail"], ["ArrowUp", "Drucker"], ["ArrowUp", "E-Mail"], ["End", "Drucker"], ["Home", "E-Mail"]]) {
      fireEvent.keyDown(document.activeElement!, { key });
      expect(item(name!)).toHaveFocus();
    }
    fireEvent.keyDown(document.activeElement!, { key: "x" });
    // ArrowRight on the open trigger goes back into the submenu
    trigger().focus();
    fireEvent.keyDown(trigger(), { key: "Enter" });
    expect(item("E-Mail")).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(item("E-Mail")).toBeNull();
    expect(trigger()).toHaveFocus();
    fireEvent.keyDown(trigger(), { key: " " });
    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    expect(trigger()).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
    screen.getByRole("menuitem", { name: "Öffnen" }).focus();
    fireEvent.keyDown(screen.getByRole("menuitem", { name: "Öffnen" }), { key: "ArrowDown" });
    expect(trigger()).toHaveFocus();
  });

  it("stays open while the pointer heads for it and closes when it goes elsewhere", () => {
    setup();
    fireEvent.click(trigger());
    const panel = screen.getAllByRole("menu")[1]!;
    rect(panel, { left: 100, right: 200, top: 0, bottom: 100 });
    const other = screen.getByRole("menuitem", { name: "Öffnen" });
    const parentPointer = vi.fn();
    other.parentElement!.addEventListener("pointermove", parentPointer);
    fireEvent.pointerMove(document.body, { clientX: 1, clientY: 1 });
    fireEvent.pointerMove(trigger(), { clientX: 20, clientY: 50 });
    parentPointer.mockClear();
    fireEvent.pointerMove(other, { clientX: 60, clientY: 50 });
    expect(item("E-Mail")).not.toBeNull();
    expect(parentPointer).not.toHaveBeenCalled();
    fireEvent.pointerMove(other, { clientX: 10, clientY: 50 });
    expect(item("E-Mail")).toBeNull();
  });

  it("gives the entry under a resting pointer its turn, also when flipped to the left", () => {
    const width = window.innerWidth;
    const spy = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, right: width + 10, top: 0, bottom: 100 } as DOMRect);
    setup();
    fireEvent.click(trigger());
    const panel = screen.getAllByRole("menu")[1]!;
    expect(panel).toHaveAttribute("data-flip");
    spy.mockRestore();
    rect(panel, { left: 0, right: 100, top: 0, bottom: 100 });
    const other = screen.getByRole("menuitem", { name: "Öffnen" });
    const woken = vi.fn();
    fireEvent.pointerMove(trigger(), { clientX: 180, clientY: 50 });
    fireEvent.pointerMove(other, { clientX: 140, clientY: 50 });
    other.addEventListener("pointerover", woken);
    act(() => void vi.advanceTimersByTime(SUBMENU_REST_MS));
    act(() => void vi.runAllTimers());
    expect(item("E-Mail")).toBeNull();
    expect(woken).toHaveBeenCalled();
  });

  it("does nothing while disabled", () => {
    setup(vi.fn(), true);
    fireEvent.keyDown(trigger(), { key: "ArrowRight" });
    expect(item("E-Mail")).toBeNull();
  });
});
