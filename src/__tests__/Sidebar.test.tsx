import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Sidebar } from "../index.js";

describe("Sidebar", () => {
  it("is a named navigation with the toggle first and the content below", () => {
    render(
      <Sidebar label="Seiten" collapsed={false} onToggle={() => undefined}>
        <a href="#x">Inhalt</a>
      </Sidebar>,
    );
    const nav = screen.getByRole("navigation", { name: "Seiten" });
    expect(nav).toHaveClass("sidebar");
    expect(nav).not.toHaveClass("sidebar-collapsed");
    expect(nav.firstElementChild).toBe(screen.getByRole("button", { name: "Seitenleiste einklappen" }));
    expect(screen.getByRole("link", { name: "Inhalt" })).toBeInTheDocument();
  });

  it("shows the toggle as expanded with visible text and calls onToggle", async () => {
    const onToggle = vi.fn();
    render(
      <Sidebar label="Seiten" collapsed={false} onToggle={onToggle} toggleText="Zuklappen">
        <span />
      </Sidebar>,
    );
    const toggle = screen.getByRole("button", { name: "Seitenleiste einklappen" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAttribute("title", "Seitenleiste einklappen");
    expect(toggle).toHaveTextContent("Zuklappen");
    expect(toggle.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    await userEvent.click(toggle);
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it("marks the collapsed state and offers to expand", () => {
    render(
      <Sidebar label="Seiten" collapsed onToggle={() => undefined} className="mine">
        <span />
      </Sidebar>,
    );
    expect(screen.getByRole("navigation")).toHaveClass("sidebar", "sidebar-collapsed", "mine");
    const toggle = screen.getByRole("button", { name: "Seitenleiste ausklappen" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("takes its own toggle labels", () => {
    render(
      <Sidebar label="Pages" collapsed={false} onToggle={() => undefined} collapseLabel="Collapse sidebar" expandLabel="Expand sidebar">
        <span />
      </Sidebar>,
    );
    expect(screen.getByRole("button", { name: "Collapse sidebar" })).toBeInTheDocument();
  });
});
