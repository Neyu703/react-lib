import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Dock, SpotlightCard } from "../fx/index.js";
import { pointer, reduce, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

describe("cards and dock", () => {
  it("lights and tilts a card", () => {
    render(<SpotlightCard tilt={10}>card</SpotlightCard>);
    const card = screen.getByText("card");
    pointer(card, "pointermove", { x: 1, y: 1 });
    expect(card.style.getPropertyValue("--fx-x")).toBe("1px");
    expect(card.style.getPropertyValue("--fx-tilt-x")).toBe("-5deg");
    pointer(card, "pointerout");
    expect(card.style.getPropertyValue("--fx-tilt-x")).toBe("");
    pointer(card, "pointermove", { kind: "touch" });
    reduce(true);
    pointer(card, "pointermove");
    expect(card.style.getPropertyValue("--fx-tilt-y")).toBe("");
  });

  it("measures a card with a size and stays flat without tilt", () => {
    render(<SpotlightCard>flat</SpotlightCard>);
    const flat = screen.getByText("flat");
    pointer(flat, "pointermove", { x: 1 });
    expect(flat.style.getPropertyValue("--fx-tilt-x")).toBe("");
  });

  it("tilts by the size of the card", () => {
    render(<SpotlightCard tilt={10}>sized</SpotlightCard>);
    const card = screen.getByText("sized");
    card.getBoundingClientRect = () => new DOMRect(0, 0, 100, 50);
    pointer(card, "pointermove", { x: 100, y: 50 });
    expect(card.style.getPropertyValue("--fx-tilt-x")).toBe("-5deg");
    expect(card.style.getPropertyValue("--fx-tilt-y")).toBe("5deg");
  });

  it("grows dock items near the mouse and selects them", () => {
    const onSelect = vi.fn();
    render(
      <Dock
        label="Main"
        zoom={2}
        items={[
          { id: "a", label: "Home", icon: "h", active: true, onSelect },
          { id: "b", label: "Mail", icon: "m", onSelect },
        ]}
      />,
    );
    const home = screen.getByRole("button", { name: "Home" });
    const bar = screen.getByRole("navigation", { name: "Main" });
    expect(home).toHaveAttribute("aria-current", "page");
    fireEvent.click(home);
    expect(onSelect).toHaveBeenCalledOnce();
    pointer(bar, "pointermove", { x: 0 });
    expect(home.style.getPropertyValue("--fx-zoom")).toBe("2");
    pointer(bar, "pointerout");
    expect(home.style.getPropertyValue("--fx-zoom")).toBe("1");
    pointer(bar, "pointermove", { kind: "touch" });
    reduce(true);
    pointer(bar, "pointermove");
    expect(home.style.getPropertyValue("--fx-zoom")).toBe("1");
  });
});
