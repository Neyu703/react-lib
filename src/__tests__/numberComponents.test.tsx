import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  BarLabels,
  CountBadge,
  DeltaBadge,
  DotNumber,
  LikeButton,
  NumberMeter,
  NumberObject,
  PriceDrop,
  Rating,
  Scoreboard,
  Sparkline,
  Stepper,
} from "../index.js";

const lit = (root: ParentNode): number => root.querySelectorAll('[data-lit="true"]').length;

describe("DotNumber", () => {
  it("lights the dots of each character and says the number once", () => {
    const { container } = render(<DotNumber value={-1.5} className="mine" />);
    expect(container.querySelector(".visually-hidden")).toHaveTextContent("-1,5");
    expect(container.querySelectorAll("svg")).toHaveLength(4);
    expect(lit(container.querySelectorAll("svg")[0] as SVGElement)).toBe(5);
    expect(container.firstElementChild).toHaveClass("dot-number-dots", "mine");
  });

  it("lights segments; a comma is a dot and an unknown sign stays dark", () => {
    const { container } = render(
      <DotNumber variant="segments" value={8.1} format={{ style: "unit", unit: "percent" }} />,
    );
    const [eight, comma, one, unit] = [...container.querySelectorAll("svg")] as SVGElement[];
    expect(lit(eight as SVGElement)).toBe(7);
    expect(comma?.querySelectorAll("circle")).toHaveLength(1);
    expect(lit(one as SVGElement)).toBe(2);
    expect(lit(unit as SVGElement)).toBe(0);
    const { container: english } = render(<DotNumber variant="segments" value={8.1} locale="en-GB" />);
    expect(english.querySelectorAll("circle")).toHaveLength(1);
  });

  it("moves the same particles to the next number and hides them without one", () => {
    const { container, rerender } = render(<DotNumber variant="particles" value={1} />);
    const first = container.querySelector("circle") as SVGCircleElement;
    const place = first.style.transform;
    rerender(<DotNumber variant="particles" value={4} />);
    expect(container.querySelector("circle")).toBe(first);
    expect(first.style.transform).not.toBe(place);
    rerender(<DotNumber variant="particles" value={Number.POSITIVE_INFINITY} />);
    expect(container.querySelector("circle")?.style.opacity).toBe("0");
  });
});

describe("NumberMeter", () => {
  it("is a ring in percent by default and stays in its range", () => {
    const { rerender } = render(<NumberMeter label="Anteil" value={150} min={100} max={200} />);
    const meter = screen.getByRole("meter", { name: "Anteil" });
    expect(meter).toHaveAttribute("aria-valuenow", "150");
    expect(meter).toHaveAttribute("aria-valuetext", "50 %");
    rerender(<NumberMeter label="Anteil" value={500} min={100} max={200} />);
    expect(meter).toHaveAttribute("aria-valuenow", "200");
    rerender(<NumberMeter label="Anteil" value={3} min={5} max={5} />);
    expect(meter).toHaveTextContent("0 %");
    expect(meter.querySelector(".meter-fill")).toHaveAttribute("opacity", "0");
  });

  it("turns the hand of the gauge", () => {
    const { container, rerender } = render(<NumberMeter variant="gauge" label="Tempo" value={40} max={160} />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "40");
    expect(container.querySelector<SVGElement>(".meter-hand")?.style.transform).toBe("rotate(-45deg)");
    rerender(<NumberMeter variant="gauge" label="Tempo" value={0} max={160} />);
    expect(container.querySelector(".meter-fill")).toHaveAttribute("opacity", "0");
  });

  it("puts the share above a progress bar", () => {
    render(<NumberMeter variant="progress" label="Export" value={1} max={4} className="mine" />);
    expect(screen.getByRole("progressbar", { name: "Export" })).toHaveAttribute("aria-valuenow", "25");
    expect(screen.getByText("25 %")).toHaveAttribute("aria-hidden", "true");
  });

  it("shows the seconds left and the time gone as timers", () => {
    const { container } = render(
      <>
        <NumberMeter variant="countdown" label="Pause" value={3} max={10} />
        <NumberMeter variant="stopwatch" label="Laufzeit" value={77} />
      </>,
    );
    expect(screen.getByRole("timer", { name: "Pause" })).toHaveTextContent("3");
    expect(screen.getByRole("timer", { name: "Laufzeit" })).toHaveTextContent("1:17");
    // More than one turn, so the hand never runs back at the full minute
    expect(container.querySelector<SVGElement>(".meter-hand")?.style.transform).toBe("rotate(462deg)");
  });

  it("names dial and ruler with their value", () => {
    render(
      <>
        <NumberMeter variant="dial" label="Stufe" value={7} />
        <NumberMeter variant="ruler" label="Größe" value={175} />
      </>,
    );
    const dial = screen.getByRole("img", { name: "Stufe: 7" });
    expect(dial.querySelector('[data-on="true"]')).toHaveTextContent("7");
    const ruler = screen.getByRole("img", { name: "Größe: 175" });
    expect([...ruler.querySelectorAll("text")].map((each) => each.textContent)).toEqual(["170", "180"]);
  });
});

describe("NumberObject", () => {
  it("rolls a die between 1 and 6", () => {
    const { container, rerender } = render(<NumberObject label="Wurf" value={5} />);
    expect(screen.getByRole("img", { name: "Wurf: 5" })).toHaveClass("number-object-dice");
    expect(lit(container)).toBe(5);
    rerender(<NumberObject label="Wurf" value={9} />);
    expect(lit(container)).toBe(6);
  });

  it("counts tens and ones on the abacus", () => {
    const { container } = render(<NumberObject variant="abacus" label="Wert" value={27} />);
    expect(lit(container)).toBe(9);
  });

  it("bundles tally marks in fives", () => {
    const { container } = render(<NumberObject variant="tally" label="Striche" value={13} />);
    expect([...container.querySelectorAll("svg")].map((group) => group.querySelectorAll("path").length)).toEqual([5, 5, 3]);
    expect(lit(container)).toBe(2);
  });

  it("shows a calendar sheet and the floor of a lift", () => {
    render(
      <>
        <NumberObject variant="calendar" label="Datum" caption="Dez" value={21} />
        <NumberObject variant="elevator" label="Etage" value={-2} />
      </>,
    );
    expect(screen.getByRole("img", { name: "Datum: 21 Dez" }).querySelector(".number-object-head")).toHaveTextContent("Dez");
    expect(screen.getByRole("img", { name: "Etage: -2" }).querySelector(".animated-number-push")).not.toBeNull();
  });
});

describe("Scoreboard", () => {
  it("marks the leading side, and none in a draw", () => {
    const { container, rerender } = render(<Scoreboard home={3} away={1} />);
    const leading = (): (string | null)[] =>
      [...container.querySelectorAll("[data-leading]")].map((side) => side.getAttribute("data-leading"));
    expect(leading()).toEqual(["true", "false"]);
    expect(screen.getByText("Heim")).toBeInTheDocument();
    rerender(<Scoreboard home={3} away={3} homeLabel="A" awayLabel="B" />);
    expect(leading()).toEqual(["false", "false"]);
  });
});

describe("PriceDrop", () => {
  it("strikes the former price only if the new one is lower", () => {
    const { container, rerender } = render(<PriceDrop before={29} value={19} />);
    expect(container.querySelector("del")).toHaveTextContent("Vorher 29,00 €");
    expect(container.querySelector(".price-drop-now")).toHaveTextContent("Jetzt 19,00 €");
    rerender(<PriceDrop before={29} value={29} currency="USD" />);
    expect(container.querySelector("del")).toBeNull();
    expect(container).not.toHaveTextContent("Jetzt");
  });
});

describe("DeltaBadge", () => {
  it.each([
    { delta: 0.12, good: "up", text: "+12 %", tone: "ok", way: "up" },
    { delta: -0.108, good: "up", text: "-10,8 %", tone: "fail", way: "down" },
    { delta: -0.5, good: "down", text: "-50 %", tone: "ok", way: "down" },
    { delta: 0, good: "up", text: "0 %", tone: "neutral", way: undefined },
  ] as const)("judges $delta when $good is good", ({ delta, good, text, tone, way }) => {
    const { container } = render(<DeltaBadge value={1284} delta={delta} good={good} />);
    const change = container.querySelector(".delta-badge-change");
    expect(change).toHaveTextContent(text);
    expect(change).toHaveAttribute("data-tone", tone);
    expect(change?.querySelector(".number-arrow")?.getAttribute("data-way") ?? undefined).toBe(way);
  });
});

describe("Rating", () => {
  it("fills the stars up to the exact share", () => {
    const { container } = render(<Rating value={3.2} />);
    expect(screen.getByRole("img", { name: "Bewertung: 3,2 von 5" })).toBeInTheDocument();
    expect(container.querySelector<HTMLElement>(".rating-stars > span")?.style.clipPath).toMatch(/^inset\(0(px)? 36%/);
  });
});

describe("LikeButton", () => {
  it("reports the opposite state", async () => {
    const onToggle = vi.fn();
    render(<LikeButton liked count={100} onToggle={onToggle} />);
    const button = screen.getByRole("button", { name: "Gefällt mir: 100", pressed: true });
    await userEvent.click(button);
    expect(onToggle).toHaveBeenCalledWith(false);
  });

  it("can be locked", () => {
    render(<LikeButton liked={false} count={1} onToggle={vi.fn()} label="Merken" disabled />);
    expect(screen.getByRole("button", { name: /Merken/ })).toBeDisabled();
  });
});

describe("CountBadge", () => {
  it("cuts off large counts, speaks its label and is gone at zero", () => {
    const { container, rerender } = render(
      <CountBadge count={120} label="120 neue Nachrichten">
        <i />
      </CountBadge>,
    );
    expect(screen.getByText("99+")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("120 neue Nachrichten")).toHaveClass("visually-hidden");
    rerender(
      <CountBadge count={3} label="3 neue Nachrichten">
        <i />
      </CountBadge>,
    );
    expect(screen.getByText("3")).toBeInTheDocument();
    rerender(
      <CountBadge count={0} label="nichts">
        <i />
      </CountBadge>,
    );
    expect(container.querySelector(".count-badge-count")).toBeNull();
    expect(container.querySelector("i")).not.toBeNull();
  });
});

describe("Sparkline", () => {
  const line = (root: ParentNode): string => root.querySelector(".sparkline-line")?.getAttribute("d") ?? "";

  it("runs from the first to the last value", () => {
    const { container } = render(<Sparkline label="Besuche" values={[20, 58]} />);
    expect(screen.getByRole("img", { name: "Besuche: von 20 auf 58" })).toBeInTheDocument();
    expect(line(container)).toBe("M4.0 28.0L96.0 4.0");
  });

  it("copes with one value, a flat course and none at all", () => {
    const { container, rerender } = render(<Sparkline label="Besuche" values={[5]} />);
    expect(line(container)).toBe("M50.0 16.0");
    rerender(<Sparkline label="Besuche" values={[5, 5]} />);
    expect(line(container)).toBe("M4.0 16.0L96.0 16.0");
    rerender(<Sparkline label="Besuche" values={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("BarLabels", () => {
  const heights = (root: ParentNode): string[] =>
    [...root.querySelectorAll<HTMLElement>(".bar-labels-bar")].map((bar) => bar.style.height);

  it("scales the bars to the highest and emphasises one", () => {
    const { container } = render(
      <BarLabels
        label="Umsatz"
        highlight={1}
        items={[
          { label: "Q1", value: 20 },
          { label: "Q2", value: 40 },
          { label: "Q3", value: -5 },
        ]}
      />,
    );
    expect(screen.getByRole("list", { name: "Umsatz" })).toBeInTheDocument();
    expect(heights(container)).toEqual(["50%", "100%", "0%"]);
    expect(container.querySelector('[data-highlight="true"]')).toHaveTextContent("Q2");
  });

  it("draws nothing but zeros flat", () => {
    const { container } = render(<BarLabels label="Umsatz" items={[{ label: "Q1", value: 0 }]} />);
    expect(heights(container)).toEqual(["0%"]);
  });
});

describe("Stepper", () => {
  function Field({ start = 3, report = vi.fn(), ...rest }: { start?: number; report?: (value: number) => void; min?: number; max?: number; step?: number }) {
    const [value, setValue] = useState(start);
    return (
      <Stepper
        label="Menge"
        value={value}
        onChange={(next) => {
          report(next);
          setValue(next);
        }}
        {...rest}
      />
    );
  }
  const field = (): HTMLInputElement => screen.getByRole("spinbutton", { name: "Menge" });

  it("moves by its buttons and stops at the limits", async () => {
    render(<Field min={2} max={4} />);
    expect(field()).toHaveAttribute("aria-valuemin", "2");
    expect(field()).not.toHaveAttribute("data-moved");
    await userEvent.click(screen.getByRole("button", { name: "Mehr" }));
    expect(field()).toHaveValue("4");
    expect(field()).toHaveAttribute("data-moved", "up-1");
    expect(screen.getByRole("button", { name: "Mehr" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Weniger" }));
    expect(field()).toHaveValue("3");
    expect(field()).toHaveAttribute("data-moved", "down-0");
  });

  it("does not collect rounding errors and writes a comma", async () => {
    render(<Field start={0.1} step={0.2} />);
    expect(field()).toHaveAttribute("inputmode", "decimal");
    expect(field()).not.toHaveAttribute("aria-valuemax");
    await userEvent.type(field(), "{ArrowUp}");
    expect(field()).toHaveValue("0,3");
    await userEvent.type(field(), "{ArrowDown}");
    expect(field()).toHaveValue("0,1");
  });

  it("takes typed numbers on Enter and on leaving, within the limits", async () => {
    const report = vi.fn();
    render(<Field min={0} max={50} report={report} />);
    expect(field()).toHaveAttribute("inputmode", "numeric");
    await userEvent.clear(field());
    await userEvent.type(field(), "12");
    expect(report).not.toHaveBeenCalled();
    await userEvent.type(field(), "{Enter}");
    expect(report).toHaveBeenLastCalledWith(12);
    await userEvent.type(field(), "{Backspace}2{Enter}");
    expect(report).toHaveBeenCalledTimes(1); // the same number is no change
    await userEvent.clear(field());
    await userEvent.type(field(), "900");
    await userEvent.tab();
    expect(field()).toHaveValue("50");
  });

  it("steps on from what is typed", async () => {
    render(<Field />);
    await userEvent.clear(field());
    await userEvent.type(field(), "20{ArrowUp}");
    expect(field()).toHaveValue("21");
  });

  it("drops what is no number, and Escape drops the draft only", async () => {
    const report = vi.fn();
    const outside = vi.fn();
    render(
      <div onKeyDown={outside}>
        <Field report={report} />
      </div>,
    );
    await userEvent.clear(field());
    act(() => field().blur());
    expect(field()).toHaveValue("3");
    await userEvent.type(field(), "x{Enter}");
    expect(field()).toHaveValue("3");
    fireEvent.change(field(), { target: { value: "9" } });
    outside.mockClear();
    fireEvent.keyDown(field(), { key: "Escape" });
    expect(field()).toHaveValue("3");
    expect(outside).not.toHaveBeenCalled();
    fireEvent.keyDown(field(), { key: "Escape" });
    expect(outside).toHaveBeenCalledTimes(1);
    expect(report).not.toHaveBeenCalled();
  });

  it("can be locked", () => {
    render(<Stepper id="amount" label="Menge" value={1} onChange={vi.fn()} disabled />);
    expect(field()).toBeDisabled();
    expect(screen.getByRole("button", { name: "Mehr" })).toBeDisabled();
  });
});
