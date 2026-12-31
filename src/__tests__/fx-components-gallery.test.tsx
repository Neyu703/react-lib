import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Carousel, DriftWall, Masonry, SphereGallery } from "../fx/index.js";
import { pointer, reduce, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

const slides = Array.from({ length: 5 }, (_, at) => ({ id: `s${at}`, label: `Slide ${at}`, content: `content ${at}` }));

const current = (): string => document.querySelector(".fx-slide[aria-current]")!.getAttribute("aria-label")!;
const view = (): Element => document.querySelector(".fx-carousel-view")!;
const click = (name: string): boolean => fireEvent.click(screen.getByRole("button", { name }));

describe("Carousel", () => {
  it("steps with buttons, dots, keys and clicks on neighbours", () => {
    const onChange = vi.fn();
    render(<Carousel label="Pictures" slides={slides} onChange={onChange} />);
    click("Weiter");
    expect(current()).toBe("Slide 1");
    click("Zurück");
    click("Zurück");
    expect(current()).toBe("Slide 4");
    click("Slide 2");
    expect(current()).toBe("Slide 2");
    click("Slide 2");
    const group = screen.getByRole("group", { name: "Pictures" });
    fireEvent.keyDown(group, { key: "ArrowRight" });
    fireEvent.keyDown(group, { key: "ArrowLeft" });
    fireEvent.keyDown(group, { key: "x" });
    expect(current()).toBe("Slide 2");
    fireEvent.click(document.querySelector("[aria-label='Slide 3'].fx-slide")!);
    fireEvent.click(document.querySelector("[aria-label='Slide 3'].fx-slide")!);
    expect(current()).toBe("Slide 3");
    expect(onChange).toHaveBeenLastCalledWith("s3");
  });

  it("follows a drag and turns on release", () => {
    render(<Carousel label="Pictures" slides={slides} variant="ring" />);
    pointer(view(), "pointermove", { x: 50 });
    pointer(view(), "pointerup");
    pointer(view(), "pointerdown");
    pointer(view(), "pointermove", { x: 3 });
    pointer(view(), "pointermove", { x: -200 });
    pointer(view(), "pointermove", { x: -200 });
    expect(document.querySelector(".fx-carousel")).toHaveClass("fx-dragging");
    pointer(view(), "pointerup");
    expect(current()).toBe("Slide 2");
    pointer(view(), "pointerdown");
    pointer(view(), "pointermove", { x: 60 });
    pointer(view(), "pointercancel");
    expect(current()).toBe("Slide 2");
    pointer(view(), "pointerdown");
    pointer(view(), "pointerup");
    expect(current()).toBe("Slide 2");
  });

  it("ignores other mouse buttons", () => {
    render(<Carousel label="Pictures" slides={slides} />);
    fireEvent(view(), new MouseEvent("pointerdown", { bubbles: true, button: 2 }));
    pointer(view(), "pointermove", { x: -200 });
    pointer(view(), "pointerup");
    expect(current()).toBe("Slide 0");
  });

  it("plays by itself unless looked at", () => {
    render(<Carousel label="Pictures" slides={slides} autoPlay={100} />);
    const group = screen.getByRole("group");
    tick(100);
    expect(current()).toBe("Slide 1");
    expect(screen.getByRole("status").textContent).toBe("");
    pointer(group, "pointerover");
    tick(300);
    expect(screen.getByRole("status").textContent).toBe("Slide 1");
    pointer(group, "pointerout");
    fireEvent.focus(group);
    tick(300);
    expect(current()).toBe("Slide 1");
    fireEvent.blur(group);
    tick(100);
    expect(current()).toBe("Slide 2");
  });

  it("copes with one slide, none and reduced motion", () => {
    reduce(true);
    const { rerender } = render(<Carousel label="Pictures" slides={slides} autoPlay={50} />);
    tick(200);
    expect(current()).toBe("Slide 0");
    rerender(<Carousel label="Pictures" slides={slides.slice(0, 1)} />);
    fireEvent.keyDown(screen.getByRole("group"), { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Weiter" })).toBeDisabled();
    rerender(<Carousel label="Pictures" slides={[]} />);
    expect(screen.getByRole("status").textContent).toBe("");
  });
});

describe("walls", () => {
  it("shows every picture of a drifting wall once to screen readers", () => {
    const { rerender } = render(<DriftWall label="Wall" items={slides} columns={2} tilted />);
    expect(screen.getAllByRole("listitem", { name: "Slide 0" })).toHaveLength(1);
    rerender(<DriftWall label="Wall" items={slides} />);
    expect(screen.getByRole("group", { name: "Wall" })).not.toHaveClass("fx-drift-tilted");
  });

  it("packs a masonry", () => {
    render(<Masonry items={slides} aria-label="Grid" style={{ maxWidth: 10 }} />);
    expect(screen.getByRole("list", { name: "Grid" })).toHaveClass("fx-in");
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });
});

describe("SphereGallery", () => {
  const ring = (): HTMLElement => document.querySelector<HTMLElement>(".fx-sphere ul")!;
  const turn = (): number => parseFloat(ring().style.getPropertyValue("--fx-turn") || "0");

  it("turns by itself, rests under the mouse and spins after a drag", () => {
    const onSelect = vi.fn();
    const { unmount } = render(<SphereGallery label="Ball" items={slides} speed={60} onSelect={onSelect} />);
    const group = screen.getByRole("group", { name: "Ball" });
    tick(200);
    expect(turn()).toBeGreaterThan(0);
    pointer(group, "pointerover");
    const rested = turn();
    tick(100);
    expect(turn()).toBe(rested);
    pointer(group, "pointerout");
    pointer(group, "pointermove", { x: 9 });
    pointer(group, "pointerdown");
    pointer(group, "pointermove", { x: 2 });
    pointer(group, "pointerup");
    fireEvent.click(screen.getByRole("button", { name: "Slide 1" }));
    expect(onSelect).toHaveBeenCalledWith("s1");
    pointer(group, "pointerdown");
    pointer(group, "pointermove", { x: 100 });
    pointer(group, "pointermove", { x: 200 });
    tick(50);
    pointer(group, "pointercancel");
    fireEvent.click(screen.getByRole("button", { name: "Slide 2" }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    tick(100);
    fireEvent(group, new MouseEvent("pointerdown", { bubbles: true, button: 2 }));
    unmount();
  });

  it("steps with the arrows and turns to the focused item", () => {
    reduce(true);
    render(<SphereGallery label="Coil" items={slides} layout="spiral" />);
    const group = screen.getByRole("group", { name: "Coil" });
    fireEvent.keyDown(group, { key: "ArrowRight" });
    expect(turn()).toBe(-72);
    fireEvent.keyDown(group, { key: "ArrowLeft" });
    fireEvent.keyDown(group, { key: "x" });
    expect(turn()).toBe(0);
    const button = screen.getByRole("button", { name: "Slide 2" });
    button.matches = () => false;
    fireEvent.focus(button);
    expect(turn()).toBe(0);
    button.matches = () => true;
    fireEvent.focus(button);
    expect(turn()).toBe(-80);
    fireEvent.blur(button);
    fireEvent.click(button);
  });

  it("uses rows that fit the number of items", () => {
    const many = Array.from({ length: 13 }, (_, at) => ({ id: `m${at}`, label: `M ${at}`, content: at }));
    const { rerender } = render(<SphereGallery label="Ball" items={many} speed={0} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(13);
    rerender(<SphereGallery label="Ball" items={many.slice(0, 8)} />);
    rerender(<SphereGallery label="Ball" items={slides.slice(0, 2)} />);
    rerender(<SphereGallery label="Ball" items={[]} />);
    fireEvent.keyDown(screen.getByRole("group"), { key: "ArrowRight" });
  });
});
