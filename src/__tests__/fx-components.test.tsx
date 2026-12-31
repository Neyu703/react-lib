import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CardGrid, DecayCard, Dock, SpecularButton, SpotlightCard } from "../fx/index.js";
import { pointer, reduce, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

const items = (onSelect: () => void) => [
  { id: "a", label: "Home", icon: "h", active: true, onSelect },
  { id: "b", label: "Mail", icon: "m", tone: "red", onSelect },
];

describe("cards", () => {
  it("lights and tilts a card and passes events on", () => {
    const move = vi.fn();
    const leave = vi.fn();
    render(
      <SpotlightCard tilt={10} effect="holo" onPointerMove={move} onPointerLeave={leave}>
        card
      </SpotlightCard>,
    );
    const card = screen.getByText("card");
    expect(card).toHaveClass("fx-card-holo");
    card.getBoundingClientRect = () => new DOMRect(0, 0, 100, 50);
    pointer(card, "pointermove", { x: 100, y: 50 });
    expect(card.style.getPropertyValue("--fx-x")).toBe("100px");
    expect(card.style.getPropertyValue("--fx-px")).toBe("1");
    expect(card.style.getPropertyValue("--fx-tilt-x")).toBe("-5deg");
    expect(card).toHaveAttribute("data-tilting");
    pointer(card, "pointerout");
    expect(card.style.getPropertyValue("--fx-tilt-x")).toBe("");
    expect(move).toHaveBeenCalled();
    expect(leave).toHaveBeenCalled();
    pointer(card, "pointermove", { kind: "touch" });
    reduce(true);
    pointer(card, "pointermove");
    expect(card.style.getPropertyValue("--fx-tilt-y")).toBe("");
  });

  it("stays flat without tilt and copes with a card without size", () => {
    render(<SpotlightCard>flat</SpotlightCard>);
    const flat = screen.getByText("flat");
    pointer(flat, "pointermove", { x: 1 });
    expect(flat).not.toHaveClass("fx-card-spotlight");
    expect(flat.style.getPropertyValue("--fx-tilt-x")).toBe("");
    pointer(flat, "pointerout");
  });

  it("shares one light across a grid", () => {
    const move = vi.fn();
    const { rerender } = render(
      <CardGrid monochrome onPointerMove={move} data-testid="grid">
        <SpotlightCard>one</SpotlightCard>
      </CardGrid>,
    );
    pointer(screen.getByTestId("grid"), "pointermove", { x: 7 });
    expect(screen.getByText("one").style.getPropertyValue("--fx-x")).toBe("7px");
    expect(screen.getByTestId("grid")).toHaveClass("fx-monochrome");
    expect(move).toHaveBeenCalled();
    rerender(<CardGrid data-testid="grid">x</CardGrid>);
    pointer(screen.getByTestId("grid"), "pointermove");
  });

  it("tears under a fast pointer and heals", () => {
    const move = vi.fn();
    const { container, unmount } = render(
      <DecayCard onPointerMove={move} data-testid="decay">
        torn
      </DecayCard>,
    );
    const card = screen.getByTestId("decay");
    const map = container.querySelector("feDisplacementMap")!;
    const content = screen.getByText("torn");
    pointer(card, "pointermove", { x: 0 });
    pointer(card, "pointermove", { x: 500 });
    expect(map.getAttribute("scale")).toBe("60.0");
    expect(content.style.filter).toContain("url(");
    tick(100);
    pointer(card, "pointermove", { x: 501 });
    tick(2000);
    expect(map.getAttribute("scale")).toBe("0.0");
    expect(content.style.filter).toBe("");
    pointer(card, "pointerout");
    reduce(true);
    pointer(card, "pointermove", { x: 0 });
    pointer(card, "pointermove", { x: 500 });
    expect(map.getAttribute("scale")).toBe("0.0");
    unmount();
  });

  it("turns its rim towards the mouse", () => {
    const { unmount } = render(<SpecularButton className="x">go</SpecularButton>);
    const button = screen.getByRole("button", { name: "go" });
    pointer(document.body, "pointermove", { x: 10, y: 0 });
    expect(button.style.getPropertyValue("--fx-angle")).toBe("90deg");
    unmount();
    reduce(true);
    render(<SpecularButton>still</SpecularButton>);
    pointer(document.body, "pointermove", { x: 10 });
    expect(screen.getByRole("button", { name: "still" }).style.getPropertyValue("--fx-angle")).toBe("");
  });
});

describe("dock", () => {
  it("swells items near the mouse, shifts them apart and selects them", () => {
    const onSelect = vi.fn();
    render(<Dock label="Main" zoom={2} variant="glass" items={items(onSelect)} />);
    const home = screen.getByRole("button", { name: "Home" });
    const bar = screen.getByRole("navigation", { name: "Main" });
    expect(home).toHaveAttribute("aria-current", "page");
    fireEvent.click(home);
    expect(onSelect).toHaveBeenCalledOnce();
    pointer(bar, "pointermove", { x: 0 });
    expect(home.style.getPropertyValue("--fx-zoom")).toBe("2.000");
    expect(bar.style.getPropertyValue("--fx-grow")).toBe("44.0px");
    pointer(bar, "pointermove", { x: 500 });
    expect(home.style.getPropertyValue("--fx-zoom")).toBe("1.000");
    pointer(bar, "pointerout");
    expect(home.style.getPropertyValue("--fx-zoom")).toBe("");
    pointer(bar, "pointermove", { kind: "touch" });
    reduce(true);
    pointer(bar, "pointermove");
    expect(home.style.getPropertyValue("--fx-zoom")).toBe("");
  });

  it("uses the width of an item when it has one", () => {
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(10);
    render(<Dock label="Small" zoom={2} items={items(() => undefined)} />);
    const bar = screen.getByRole("navigation", { name: "Small" });
    pointer(bar, "pointermove", { x: 0 });
    expect(bar.style.getPropertyValue("--fx-grow")).toBe("10.0px");
  });
});
