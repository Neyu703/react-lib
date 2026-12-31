import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ChapterRail, Discard, Dodge, FanStack, FocusLens, SwipeToast, TearTicket, WarmTooltip } from "../fx/index.js";
import { pointer, reduce, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

const capture = (): void => {
  Element.prototype.setPointerCapture = vi.fn();
};

describe("SwipeToast", () => {
  const out = 220;

  it("times out, pausing while pointed at or focused", () => {
    const onDismiss = vi.fn();
    render(
      <SwipeToast onDismiss={onDismiss} durationMs={1000}>
        Hallo
      </SwipeToast>,
    );
    const toast = screen.getByRole("status");
    tick(600);
    pointer(toast, "pointerover");
    expect(toast).toHaveAttribute("data-paused");
    tick(5000);
    pointer(toast, "pointerout");
    fireEvent.focus(toast);
    tick(5000);
    fireEvent.blur(toast);
    pointer(toast, "pointerover", { kind: "touch" });
    expect(toast).not.toHaveAttribute("data-paused");
    tick(400);
    expect(toast).toHaveAttribute("data-leaving", "1");
    tick(out);
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("is thrown out by a swipe and springs back from a short one", () => {
    capture();
    const onDismiss = vi.fn();
    render(
      <SwipeToast tone="danger" onDismiss={onDismiss} durationMs={0}>
        Weg <a href="#x">Link</a>
      </SwipeToast>,
    );
    const toast = screen.getByRole("alert");
    const at = (type: string, x: number, time: number): void => {
      const event = new MouseEvent(type, { bubbles: true, clientX: x });
      Object.defineProperty(event, "timeStamp", { value: 1000 + time });
      fireEvent(toast, event);
    };
    at("pointermove", 50, 0);
    at("pointerup", 50, 0);
    pointer(screen.getByText("Link"), "pointerdown");
    at("pointermove", 200, 0);
    expect(toast).not.toHaveAttribute("data-dragging");
    at("pointerdown", 0, 0);
    at("pointermove", 40, 500);
    expect(toast).toHaveAttribute("data-dragging");
    at("pointerup", 40, 1000);
    expect(toast).not.toHaveAttribute("data-leaving");
    at("pointerdown", 0, 0);
    at("pointermove", 40, 10);
    at("pointercancel", 40, 20);
    expect(toast).not.toHaveAttribute("data-dragging");
    at("pointerdown", 0, 0);
    at("pointerup", -30, 10);
    expect(toast).toHaveAttribute("data-leaving", "-1");
    tick(out);
    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it("closes by button, Escape or a long drag", () => {
    capture();
    for (const close of [
      (toast: HTMLElement) => fireEvent.click(screen.getByRole("button", { name: "Schließen" }), toast),
      (toast: HTMLElement) => fireEvent.keyDown(toast, { key: "Escape" }),
      (toast: HTMLElement) => {
        pointer(toast, "pointerdown");
        pointer(toast, "pointerup", { x: 120 });
      },
    ]) {
      const onDismiss = vi.fn();
      const view = render(<SwipeToast onDismiss={onDismiss}>x</SwipeToast>);
      const toast = screen.getByRole("status");
      fireEvent.keyDown(toast, { key: "a" });
      close(toast);
      tick(out);
      expect(onDismiss).toHaveBeenCalledOnce();
      view.unmount();
    }
  });
});

describe("Discard", () => {
  it("shreds or crumples, then reports it is gone", () => {
    const onGone = vi.fn();
    const { container, rerender } = render(
      <Discard gone={false} onGone={onGone}>
        Akte
      </Discard>,
    );
    rerender(
      <Discard gone onGone={onGone}>
        Akte
      </Discard>,
    );
    expect(container.querySelectorAll(".fx-discard-strip")).toHaveLength(8);
    tick(900);
    expect(onGone).toHaveBeenCalledOnce();
    rerender(
      <Discard gone onGone={onGone} effect="crumple">
        Akte
      </Discard>,
    );
    expect(container.querySelector(".fx-discard-strip")).toBeNull();
    tick(700);
    expect(onGone).toHaveBeenCalledTimes(2);
  });

  it("goes at once with reduced motion", () => {
    reduce(true);
    const onGone = vi.fn();
    const { container } = render(
      <Discard gone onGone={onGone}>
        Akte
      </Discard>,
    );
    tick(0);
    expect(onGone).toHaveBeenCalledOnce();
    expect(container.querySelector(".fx-discard-strip")).toBeNull();
  });
});

describe("TearTicket", () => {
  it("tears by dragging the stub far enough or pressing it", () => {
    capture();
    const onTear = vi.fn();
    const { container, rerender } = render(
      <TearTicket stubLabel="Ab" torn={false} onTear={onTear}>
        Karte
      </TearTicket>,
    );
    const stub = screen.getByRole("button", { name: "Ab" });
    pointer(stub, "pointermove", { x: 100 });
    stub.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 2 }));
    pointer(stub, "pointerdown");
    pointer(stub, "pointermove", { x: 30 });
    expect(container.firstChild).toHaveAttribute("data-pulling");
    pointer(stub, "pointerup");
    fireEvent.click(stub);
    pointer(stub, "pointerdown");
    pointer(stub, "pointermove", { x: 2 });
    pointer(stub, "pointercancel");
    expect(onTear).not.toHaveBeenCalled();
    fireEvent.click(stub);
    pointer(stub, "pointerdown");
    pointer(stub, "pointermove", { x: 80 });
    expect(onTear).toHaveBeenCalledTimes(2);
    rerender(
      <TearTicket stubLabel="Ab" torn onTear={onTear}>
        Karte
      </TearTicket>,
    );
    expect(stub).toBeDisabled();
  });
});

describe("Dodge", () => {
  it("flees from a mouse until it is tired", () => {
    const { container } = render(
      <Dodge tries={8} reach={100}>
        <button type="button">Ja</button>
      </Dodge>,
    );
    const inner = container.querySelector(".fx-dodge > span")!;
    const home = container.firstChild as HTMLElement;
    pointer(inner, "pointerover", { kind: "touch" });
    expect(home.style.getPropertyValue("--fx-x")).toBe("0px");
    for (let at = 0; at < 7; at++) {
      pointer(inner, "pointerover", { x: -50, y: 0 });
      expect(Math.abs(Number.parseFloat(home.style.getPropertyValue("--fx-x")))).toBeLessThanOrEqual(200);
    }
    pointer(inner, "pointerover", { x: -50 });
    expect(home).toHaveAttribute("data-tired");
    expect(home.style.getPropertyValue("--fx-x")).toBe("0px");
    pointer(inner, "pointerover");
  });

  it("stands still when inactive", () => {
    const { container } = render(
      <Dodge active={false}>
        <button type="button">Ja</button>
      </Dodge>,
    );
    pointer(container.querySelector(".fx-dodge > span")!, "pointerover");
    expect((container.firstChild as HTMLElement).style.getPropertyValue("--fx-x")).toBe("0px");
  });
});

describe("FanStack", () => {
  const items = [{ label: "Ada", content: "A" }, { label: "Bo", content: "B", href: "#bo" }, { label: "Cem", content: "C" }];

  it("spreads by mouse, focus or button and counts the rest", () => {
    const { container } = render(<FanStack label="Team" variant="pins" max={2} items={items} />);
    const fan = container.firstChild as HTMLElement;
    const toggle = screen.getByRole("button", { name: "+1 · Team" });
    const open = (): boolean => fan.hasAttribute("data-open");
    pointer(fan, "pointerover", { kind: "touch" });
    pointer(fan, "pointerout", { kind: "touch" });
    expect(open()).toBe(false);
    pointer(fan, "pointerover");
    expect(open()).toBe(true);
    pointer(fan, "pointerout");
    expect(open()).toBe(false);
    fireEvent.focus(screen.getByRole("img", { name: "Ada" }));
    fireEvent.blur(screen.getByRole("img", { name: "Ada" }), { relatedTarget: toggle });
    expect(open()).toBe(true);
    fireEvent.keyDown(fan, { key: "a" });
    fireEvent.keyDown(fan, { key: "Escape" });
    expect(open()).toBe(false);
    fireEvent.click(toggle);
    fireEvent.blur(toggle, { relatedTarget: document.body });
    expect(open()).toBe(false);
  });

  it("shows every card with its link", () => {
    render(<FanStack label="Quellen" items={items} />);
    expect(screen.getByRole("link", { name: "Bo" })).toHaveAttribute("href", "#bo");
    expect(screen.getByRole("button", { name: "Quellen" })).toHaveAttribute("aria-expanded", "false");
  });
});

describe("ChapterRail", () => {
  it("marks the current chapter and grows the ticks near the pointer", () => {
    const onSelect = vi.fn();
    render(<ChapterRail current="a" onSelect={onSelect} chapters={[{ id: "a", label: "Eins" }, { id: "b", label: "Zwei" }]} />);
    const [first, second] = screen.getAllByRole("button") as [HTMLElement, HTMLElement];
    expect(first).toHaveAttribute("aria-current", "location");
    pointer(second, "pointerover");
    expect(second).toHaveAttribute("data-near");
    pointer(screen.getByRole("navigation"), "pointerout");
    expect(second).not.toHaveAttribute("data-near");
    fireEvent.focus(second);
    fireEvent.blur(second);
    fireEvent.click(second);
    expect(onSelect).toHaveBeenCalledWith("b");
  });
});

describe("WarmTooltip and FocusLens", () => {
  it("waits for the first tip and answers at once for the next", () => {
    render(
      <>
        <WarmTooltip content="Erster">
          <button type="button">a</button>
        </WarmTooltip>
        <WarmTooltip content="Zweiter" side="bottom">
          <button type="button">b</button>
        </WarmTooltip>
      </>,
    );
    const a = screen.getByRole("button", { name: "a" });
    const b = screen.getByRole("button", { name: "b" });
    tick(1000);
    pointer(a.parentElement!, "pointerover", { kind: "touch" });
    tick(600);
    expect(screen.queryByRole("tooltip")).toBeNull();
    pointer(a.parentElement!, "pointerover");
    tick(500);
    expect(screen.getByRole("tooltip")).toHaveAttribute("data-speed", "slow");
    expect(a).toHaveAttribute("aria-describedby", screen.getByRole("tooltip").id);
    pointer(a.parentElement!, "pointerout");
    pointer(b.parentElement!, "pointerover");
    expect(screen.getByRole("tooltip")).toHaveAttribute("data-speed", "warm");
    fireEvent.keyDown(b, { key: "x" });
    fireEvent.keyDown(b, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    vi.spyOn(b, "matches").mockReturnValueOnce(true).mockReturnValue(false);
    fireEvent.focus(b);
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    pointer(b, "pointerdown");
    fireEvent.focus(b);
    fireEvent.blur(b);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("lists the lens items", () => {
    render(<FocusLens items={[{ key: "1", content: "eins" }]} />);
    expect(screen.getByRole("listitem")).toHaveTextContent("eins");
  });
});
