import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ActivityRibbon, CometDial, ContextMeter, LatticeLoader, SignalOrb, SloshGauge, StatusMark, ThoughtLine } from "../fx/index.js";
import { tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

describe("loaders and states", () => {
  it("lays out the lattice in both patterns", () => {
    const { container } = render(
      <>
        <LatticeLoader />
        <LatticeLoader pattern="ripple" side={3} label="Sucht" />
      </>,
    );
    expect(container.querySelectorAll("i")).toHaveLength(25);
    expect(screen.getByText("Sucht")).toBeInTheDocument();
  });

  it("names each status and draws a mark unless busy", () => {
    const { container, rerender } = render(<StatusMark status="busy" />);
    expect(screen.getByRole("status")).toHaveTextContent("Läuft");
    expect(container.querySelector("path")).toBeNull();
    rerender(<StatusMark status="success" label="Gespeichert" />);
    expect(screen.getByRole("status")).toHaveTextContent("Gespeichert");
    expect(container.querySelector("path")).not.toBeNull();
  });

  it("shows the orb state with a level kept between 0 and 1", () => {
    render(<SignalOrb state="listening" level={4} />);
    expect(screen.getByRole("status")).toHaveStyle({ "--fx-level": "1" });
    expect(screen.getByRole("status")).toHaveTextContent("Hört zu");
  });
});

describe("dials and tanks", () => {
  it("reports progress, or none while unknown", () => {
    const { rerender } = render(<CometDial label="Export" value={1.4} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByRole("progressbar")).toHaveTextContent("100 %");
    rerender(<CometDial label="Export" />);
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
    rerender(<CometDial label="Export" value={0.5}>halb</CometDial>);
    expect(screen.getByRole("progressbar")).toHaveTextContent("halb");
  });

  it("sloshes only when the level changed", () => {
    const { container, rerender } = render(<SloshGauge label="Tank" value={-1} />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "0 %");
    expect(container.querySelector("[data-slosh]")).toBeNull();
    rerender(<SloshGauge label="Tank" value={0.5} tone="red" format={(n) => `${n * 10} l`} />);
    expect(screen.getByRole("meter")).toHaveTextContent("5 l");
    expect(container.querySelector("[data-slosh]")).not.toBeNull();
  });
});

describe("ContextMeter", () => {
  const parts = [{ label: "A", value: 1000 }, { label: "B", value: 500 }];

  it("adds up the parts and lights the one pointed at", () => {
    const { container, rerender } = render(<ContextMeter label="Kontext" parts={parts} capacity={4000} />);
    expect(container.firstChild).toHaveAttribute("data-level", "ok");
    const entry = screen.getByText("B", { exact: false, selector: "li" });
    for (const [on, off] of [[fireEvent.pointerEnter, fireEvent.pointerLeave], [fireEvent.focus, fireEvent.blur]] as const) {
      on(entry);
      expect(container.querySelectorAll(".fx-context-bar [data-lit]")).toHaveLength(1);
      off(entry);
      expect(container.querySelector("[data-lit]")).toBeNull();
    }
    rerender(<ContextMeter label="Kontext" parts={parts} capacity={1700} format={String} />);
    expect(container.firstChild).toHaveAttribute("data-level", "high");
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "1500 von 1700");
    rerender(<ContextMeter label="Kontext" parts={parts} capacity={0} />);
    expect(container.firstChild).toHaveAttribute("data-level", "full");
  });
});

describe("ActivityRibbon", () => {
  const points = [{ label: "Mo", value: 1 }, { label: "Di", value: 3 }, { label: "Mi", value: 2 }];

  it("reads a bar by pointer or keys, the newest otherwise", () => {
    const { container } = render(<ActivityRibbon label="Commits" points={points} />);
    const bars = screen.getByRole("slider");
    const read = (): string => container.querySelector("output")!.textContent!;
    expect(read()).toBe("Mi: 2");
    fireEvent.keyDown(bars, { key: "ArrowLeft" });
    expect(read()).toBe("Di: 3");
    fireEvent.keyDown(bars, { key: "Home" });
    fireEvent.keyDown(bars, { key: "ArrowLeft" });
    expect(read()).toBe("Mo: 1");
    fireEvent.keyDown(bars, { key: "End" });
    fireEvent.keyDown(bars, { key: "ArrowRight" });
    fireEvent.keyDown(bars, { key: "x" });
    expect(read()).toBe("Mi: 2");
    fireEvent.pointerEnter(bars.children[0]!);
    expect(read()).toBe("Mo: 1");
    fireEvent.pointerLeave(bars);
    fireEvent.blur(bars);
    expect(read()).toBe("Mi: 2");
  });

  it("copes without data", () => {
    render(<ActivityRibbon label="Leer" points={[]} />);
    fireEvent.keyDown(screen.getByRole("slider"), { key: "Home" });
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "Keine Daten");
  });
});

describe("ThoughtLine", () => {
  it("counts while thinking, then sums up and opens", () => {
    const { container, rerender } = render(<ThoughtLine steps={["Liest", "Prüft"]} thinking />);
    const button = screen.getByRole("button");
    tick(3000);
    expect(button).toHaveTextContent("Prüft3 s");
    expect(container.querySelector("[data-current]")).toHaveTextContent("Prüft");
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    rerender(<ThoughtLine steps={["Liest", "Prüft"]} thinking={false} />);
    expect(button).toHaveTextContent("3 s nachgedacht");
    expect(container.querySelector("[data-current]")).toBeNull();
    rerender(<ThoughtLine steps={[]} thinking />);
    expect(button).toHaveTextContent("Denkt nach");
  });
});
