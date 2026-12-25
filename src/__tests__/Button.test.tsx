import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../index.js";

describe("Button", () => {
  it("is a secondary, normal-sized type=button by default", () => {
    render(<Button>Speichern</Button>);
    const button = screen.getByRole("button", { name: "Speichern" });
    expect(button).toHaveAttribute("type", "button");
    expect(button.className).toBe("button button-secondary");
  });

  it.each(["primary", "secondary", "danger", "danger-outline"] as const)("applies the %s variant", (variant) => {
    render(<Button variant={variant}>X</Button>);
    expect(screen.getByRole("button")).toHaveClass(`button-${variant}`);
  });

  it("applies the small size and merges className last", () => {
    render(
      <Button
        size="small"
        className="wide"
      >
        X
      </Button>,
    );
    expect(screen.getByRole("button").className).toBe("button button-secondary button-small wide");
  });

  it("applies the big size", () => {
    render(<Button size="big">X</Button>);
    expect(screen.getByRole("button").className).toBe("button button-secondary button-big");
  });

  it.each(["attention", "ready"] as const)("marks the %s badge", (badge) => {
    render(<Button badge={badge}>X</Button>);
    expect(screen.getByRole("button").className).toBe(`button button-secondary button-${badge}`);
  });

  it("is a toggle with aria-pressed", () => {
    render(<Button aria-pressed="true">X</Button>);
    expect(screen.getByRole("button", { pressed: true })).toBeInTheDocument();
  });

  it("passes native attributes through", async () => {
    const onClick = vi.fn();
    const view = render(
      <Button
        type="submit"
        onClick={onClick}
      >
        Go
      </Button>,
    );
    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
    view.unmount();
    render(
      <Button
        disabled
        onClick={onClick}
      >
        Go
      </Button>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("shows loading, stays focusable and neither calls its handler nor submits", async () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" loading onClick={onClick}>
          Speichern
        </Button>
      </form>,
    );
    const button = screen.getByRole("button", { name: "Speichern" });
    expect(button).toHaveClass("button-loading");
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).not.toBeDisabled();
    await userEvent.click(button);
    button.focus();
    await userEvent.keyboard("{Enter}");
    expect(button).toHaveFocus();
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("leaves the busy attributes of the app alone while not loading", () => {
    render(<Button aria-busy="true">X</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-disabled");
    expect(screen.getByRole("button")).not.toHaveClass("button-loading");
  });
});
