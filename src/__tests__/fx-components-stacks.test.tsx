import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CardFan, CardStack, Folder, ScrollStack } from "../fx/index.js";
import { pointer, reduce, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

const cards = ["A", "B", "C"].map((name) => ({ id: name, label: `Card ${name}`, content: name }));

/** jsdom has no AnimationEvent, so React listens for the prefixed name. */
const endAnimation = (element: Element): void => {
  fireEvent(element, new Event("webkitAnimationEnd", { bubbles: true }));
};

const front = (): string => document.querySelector(".fx-stack-card[aria-hidden='false']")!.textContent!;

describe("CardStack", () => {
  it("moves on by button and arrow keys", () => {
    const onChange = vi.fn();
    render(<CardStack label="Stack" cards={cards} onChange={onChange} />);
    const group = screen.getByRole("group", { name: "Stack" });
    expect(front()).toBe("A");
    fireEvent.click(screen.getByRole("button", { name: "Nächste Karte" }));
    expect(front()).toBe("B");
    expect(onChange).toHaveBeenLastCalledWith("B");
    const thrown = document.querySelector(".fx-thrown")!;
    expect(thrown.textContent).toBe("A");
    endAnimation(thrown);
    fireEvent.keyDown(group, { key: "ArrowRight" });
    fireEvent.keyDown(group, { key: "ArrowLeft" });
    fireEvent.keyDown(group, { key: "a" });
    expect(front()).toBe("A");
  });

  it("is thrown by dragging the front card far enough", () => {
    render(<CardStack label="Stack" cards={cards} variant="swap" />);
    const card = screen.getByRole("article", { name: "Card A" });
    const back = document.querySelectorAll("article")[1]!;
    pointer(back, "pointerdown");
    pointer(card, "pointermove", { x: 5 });
    pointer(card, "pointerup");
    pointer(card, "pointerdown");
    pointer(card, "pointermove", { x: 40, y: 3 });
    expect(card.style.getPropertyValue("--fx-dx")).toBe("40px");
    pointer(card, "pointerup", { x: 40 });
    expect(front()).toBe("A");
    pointer(card, "pointerdown");
    pointer(card, "pointercancel", { x: 200 });
    expect(front()).toBe("A");
    pointer(card, "pointerdown");
    pointer(card, "pointerup", { x: -200 });
    expect(front()).toBe("B");
  });

  it("plays by itself and rests under pointer and focus", () => {
    render(<CardStack label="Stack" cards={cards} autoPlay={100} />);
    const group = screen.getByRole("group");
    tick(100);
    expect(front()).toBe("B");
    pointer(group, "pointerover");
    tick(300);
    expect(front()).toBe("B");
    pointer(group, "pointerout");
    tick(100);
    expect(front()).toBe("C");
    fireEvent.focus(group);
    tick(300);
    expect(front()).toBe("C");
    fireEvent.blur(group);
    tick(100);
    expect(front()).toBe("A");
  });

  it("does nothing with fewer than two cards or with reduced motion", () => {
    reduce(true);
    const { rerender } = render(<CardStack label="Stack" cards={cards} autoPlay={50} />);
    tick(200);
    expect(front()).toBe("A");
    rerender(<CardStack label="Stack" cards={cards.slice(0, 1)} />);
    fireEvent.keyDown(screen.getByRole("group"), { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Nächste Karte" })).toBeDisabled();
    rerender(<CardStack label="Stack" cards={[]} />);
    expect(screen.queryByRole("article")).toBeNull();
  });
});

describe("CardFan, ScrollStack and Folder", () => {
  it("lifts the active card of a fan", () => {
    const onSelect = vi.fn();
    render(<CardFan label="Hand" cards={cards} onSelect={onSelect} />);
    const second = screen.getByRole("button", { name: "Card B" });
    const row = second.parentElement!;
    pointer(second, "pointerover");
    expect(row).toHaveAttribute("data-active");
    expect(row.previousElementSibling).toHaveStyle({ "--fx-push": "-1" });
    pointer(second, "pointerout");
    expect(row).not.toHaveAttribute("data-active");
    fireEvent.focus(second);
    expect(row).toHaveAttribute("data-active");
    fireEvent.blur(second);
    fireEvent.click(second);
    expect(onSelect).toHaveBeenCalledWith("B");
    fireEvent.click(screen.getByRole("button", { name: "Card A" }));
  });

  it("offsets the sticking cards", () => {
    render(
      <ScrollStack top={10} peek={5} aria-label="steps">
        <p>one</p>
        <p>two</p>
      </ScrollStack>,
    );
    expect(screen.getByText("two").closest("li")).toHaveStyle({ top: "15px" });
  });

  it("opens a folder, selects a paper and closes on Escape", () => {
    const onSelect = vi.fn();
    render(<Folder label="Docs" papers={cards} onSelect={onSelect} />);
    const button = screen.getByRole("button", { name: "Docs" });
    fireEvent.keyDown(button, { key: "Escape" });
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("button", { name: "Card C" }));
    expect(onSelect).toHaveBeenCalledWith("C");
    fireEvent.keyDown(button, { key: "a" });
    fireEvent.keyDown(button, { key: "Escape" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });
});
