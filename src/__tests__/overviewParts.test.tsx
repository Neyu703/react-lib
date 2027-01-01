import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "../web/display/EmptyState.js";
import { Sparkline } from "../web/display/Sparkline.js";
import { StatGrid, StatTile } from "../web/display/StatTile.js";

describe("EmptyState", () => {
  it("shows title, text, icon and action", () => {
    const { container } = render(
      <EmptyState title="Leer" level={2} icon={<svg />} action={<button type="button">Anlegen</button>} className="mine">Text</EmptyState>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Leer" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Anlegen" })).toBeInTheDocument();
    expect(container.querySelector(".empty-state.mine .empty-state-icon")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Text")).toBeInTheDocument();
  });

  it("needs only a title", () => {
    const { container } = render(<EmptyState title="Leer" />);
    expect(container.firstElementChild!.children).toHaveLength(1);
  });
});

describe("StatTile", () => {
  it("shows the figure with unit and change", () => {
    const { container } = render(
      <StatGrid className="grid">
        <StatTile label="Dauer" value={4} unit="min" change={{ text: "1 min mehr", direction: "up", good: false }} className="mine" />
        <StatTile label="Fehler" value={0} />
      </StatGrid>,
    );
    expect(container.querySelector(".stat-grid.grid .mine")).toHaveTextContent("Dauer4 min▲ 1 min mehr");
    expect(container.querySelector(".stat-tile-change")).toHaveAttribute("data-good", "false");
    expect(container.querySelectorAll(".stat-tile-change")).toHaveLength(1);
  });

  it("fits into a grid without a class", () => {
    const { container } = render(<StatGrid>x</StatGrid>);
    expect(container.firstElementChild).toHaveClass("stat-grid", { exact: true });
  });
});

describe("Sparkline", () => {
  const line = () => document.querySelector(".sparkline-line")?.getAttribute("d");

  it("draws pieces around a gap and describes the values", () => {
    render(<Sparkline label="Zugriffe" values={[0, 10, null, 5, 5]} className="mine" />);
    expect(line()).toBe("M0.00 29.00L25.00 3.00M75.00 16.00L100.00 16.00");
    expect(screen.getByRole("img")).toHaveAccessibleName("Zugriffe: zuletzt 5, zwischen 0 und 10");
  });

  it("centres a single value", () => {
    render(<Sparkline label="Zugriffe" values={[3]} />);
    expect(line()).toBe("M50.00 16.00");
  });

  it("says when there is nothing", () => {
    render(<Sparkline label="Zugriffe" values={[null]} />);
    expect(screen.getByRole("img")).toHaveAccessibleName("Zugriffe: Keine Daten");
    expect(line()).toBeUndefined();
  });
});
