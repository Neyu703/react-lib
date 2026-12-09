import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Collapsible } from "../index.js";

describe("Collapsible", () => {
  it("shows its content and the title, with the toggle reporting the open state", () => {
    render(
      <Collapsible
        collapsed={false}
        onToggle={vi.fn()}
        title="Heute"
        id="card"
        className="card"
      >
        Inhalt
      </Collapsible>,
    );
    const card = document.getElementById("card") as HTMLElement;
    expect(card).toHaveClass("collapsible-card", "card");
    expect(card).not.toHaveClass("collapsed");
    expect(screen.getByText("Inhalt")).toBeInTheDocument();
    expect(screen.getByText("Heute")).toHaveClass("collapsible-title");
    expect(screen.getByRole("button", { name: "Ein- oder ausklappen" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("is marked collapsed and asks its owner to toggle", async () => {
    const onToggle = vi.fn();
    render(
      <Collapsible
        collapsed
        onToggle={onToggle}
        title="Heute"
        toggleLabel="Auf- oder zuklappen"
      >
        Inhalt
      </Collapsible>,
    );
    const toggle = screen.getByRole("button", { name: "Auf- oder zuklappen" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.querySelector(".collapsible-card")).toHaveClass("collapsed");
    await userEvent.click(toggle);
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it("passes the mouse events on", () => {
    const over = vi.fn();
    const out = vi.fn();
    render(
      <Collapsible
        collapsed={false}
        onToggle={vi.fn()}
        title="Heute"
        onMouseOver={over}
        onMouseOut={out}
      >
        Inhalt
      </Collapsible>,
    );
    const card = document.querySelector(".collapsible-card") as HTMLElement;
    fireEvent.mouseOver(card);
    fireEvent.mouseOut(card);
    expect(over).toHaveBeenCalledOnce();
    expect(out).toHaveBeenCalledOnce();
  });
});
