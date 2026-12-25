import { act, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InfoTip } from "../index.js";

describe("InfoTip", () => {
  it("shows its content as tooltip inside an Info marker", () => {
    const { container } = render(<InfoTip>Hilfetext</InfoTip>);
    expect(container.querySelector(".info-tip")).toHaveAttribute("aria-label", "Info");
    expect(screen.getByRole("tooltip")).toHaveTextContent("Hilfetext");
  });
});

/** jsdom drops the pointer type of synthetic events, so it is set on the event itself. */
const pointer = (type: "pointerOver" | "pointerOut", target: Element, pointerType: string): void => {
  const event = createEvent[type](target);
  Object.defineProperty(event, "pointerType", { value: pointerType });
  fireEvent(target, event);
};

const rect = (left: number): DOMRect => ({ left }) as DOMRect;

describe("InfoTip keyboard, pointer and touch", () => {
  afterEach(() => vi.restoreAllMocks());

  const setup = () => {
    render(
      <>
        <InfoTip>Hilfetext</InfoTip>
        <button>elsewhere</button>
      </>,
    );
    const marker = screen.getByRole("note", { name: "Info" });
    return { marker, dismissed: () => marker.classList.contains("info-tip-dismissed") };
  };
  const escape = (target: Element = document.body): boolean => fireEvent.keyDown(target, { key: "Escape" });

  it("is focusable and described by its tooltip", () => {
    const { marker } = setup();
    expect(marker).toHaveAttribute("tabindex", "0");
    expect(marker).toHaveAccessibleDescription("Hilfetext");
  });

  it("swallows Escape only while the tip is shown", () => {
    const { marker, dismissed } = setup();
    const outer = vi.fn();
    document.addEventListener("keydown", outer);
    expect(escape()).toBe(true);
    act(() => marker.focus());
    expect(fireEvent.keyDown(marker, { key: "a" })).toBe(true);
    outer.mockClear();
    expect(escape(marker)).toBe(false);
    expect(outer).not.toHaveBeenCalled();
    expect(dismissed()).toBe(true);
    expect(escape(marker)).toBe(true);
    act(() => marker.blur());
    expect(dismissed()).toBe(false);
    document.removeEventListener("keydown", outer);
  });

  it("stays dismissed until both the pointer and the focus have left", () => {
    const { marker, dismissed } = setup();
    pointer("pointerOver", marker, "mouse");
    act(() => marker.focus());
    escape(marker);
    pointer("pointerOut", marker, "mouse");
    expect(dismissed()).toBe(true);
    pointer("pointerOver", marker, "mouse");
    act(() => marker.blur());
    expect(dismissed()).toBe(true);
    pointer("pointerOut", marker, "mouse");
    expect(dismissed()).toBe(false);
  });

  it("toggles on a second tap", () => {
    const { marker, dismissed } = setup();
    fireEvent.pointerDown(marker);
    expect(dismissed()).toBe(false);
    act(() => marker.focus());
    fireEvent.pointerDown(marker);
    expect(dismissed()).toBe(true);
    fireEvent.pointerDown(marker);
    expect(dismissed()).toBe(false);
  });

  it("gives up the focus on a tap elsewhere, not on one inside", () => {
    const { marker } = setup();
    act(() => marker.focus());
    fireEvent.pointerDown(screen.getByRole("tooltip"));
    expect(marker).toHaveFocus();
    fireEvent.pointerDown(screen.getByRole("button", { name: "elsewhere" }));
    expect(marker).not.toHaveFocus();
  });

  it("takes no hover from a touch, so nothing stays stuck after it", () => {
    const { marker } = setup();
    pointer("pointerOver", marker, "touch");
    expect(escape()).toBe(true);
    pointer("pointerOver", marker, "mouse");
    pointer("pointerOut", marker, "touch");
    expect(escape()).toBe(false);
  });

  it.each([
    ["past the right edge", 900, 200, "-84px"],
    ["past the left edge", -50, 200, "58px"],
    ["inside the window", 100, 200, ""],
  ])("keeps a tip %s inside the window", (_, left, width, expected) => {
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(1024);
    const { marker } = setup();
    const tip = screen.getByRole("tooltip");
    Object.defineProperty(tip, "offsetWidth", { value: width });
    vi.spyOn(marker, "getBoundingClientRect").mockReturnValue(rect(left));
    act(() => marker.focus());
    expect(tip.style.left).toBe(expected);
  });
});
