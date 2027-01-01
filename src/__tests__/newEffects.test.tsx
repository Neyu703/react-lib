import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../web/buttons/Button.js";
import { CoverGlow } from "../web/display/CoverGlow.js";
import { configureReactLib } from "../core/host.js";
import { revealTheme } from "../modules/theme/revealTheme.js";
import { ThemeToggle } from "../modules/theme/index.js";

describe("Button done and progress", () => {
  it("leaves a plain button alone", () => {
    const { container } = render(<Button style={{ width: 90 }}>Speichern</Button>);
    expect(container.children).toHaveLength(1);
  });

  it("announces success beside the button without changing its name", () => {
    const { rerender } = render(<Button done={false}>Speichern</Button>);
    expect(screen.getByRole("status")).toHaveTextContent("");
    rerender(<Button done doneLabel="Gespeichert">Speichern</Button>);
    expect(screen.getByRole("status")).toHaveTextContent("Gespeichert");
    expect(screen.getByRole("button", { name: "Speichern" })).toHaveClass("button-done");
  });

  it("fills with progress, clamped, and swallows clicks", () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button progress={0.4} onClick={onClick}>Laden</Button>);
    const button = screen.getByRole("button", { name: "Laden" });
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(button.style.getPropertyValue("--button-progress")).toBe("40%");
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "40");
    rerender(<Button progress={7}>Laden</Button>);
    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "100");
  });
});

describe("Button cancel", () => {
  it("cancels a running job by a second click and keeps both texts in one place", () => {
    const onCancel = vi.fn();
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick} onCancel={onCancel}>Laden</Button>);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button).toHaveTextContent("LadenAbbrechen");
    rerender(<Button progress={0.5} onClick={onClick} onCancel={onCancel} cancelLabel="Stopp">Laden</Button>);
    expect(button).toHaveClass("button-cancellable");
    expect(button).not.toHaveAttribute("aria-disabled");
    fireEvent.click(button);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("CoverGlow", () => {
  it("adds a hidden copy of the cover behind the content", () => {
    const { container } = render(<CoverGlow src="c.png" className="x"><video /></CoverGlow>);
    expect(container.querySelector("img")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("video")).not.toBeNull();
    render(<CoverGlow src="c.png"><span>ok</span></CoverGlow>);
  });
});

describe("theme reveal", () => {
  afterEach(() => {
    Reflect.deleteProperty(document, "startViewTransition");
    document.documentElement.removeAttribute("style");
  });
  const transitions = (finished: Promise<void>) => {
    const start = vi.fn((update: () => void) => {
      update();
      return { finished } as unknown as ViewTransition;
    });
    document.startViewTransition = start as unknown as typeof document.startViewTransition;
    document.documentElement.style.setProperty("--motion", "0.2s");
    return start;
  };

  it("just changes without View Transitions or with motion off", () => {
    const change = vi.fn();
    revealTheme(document.body, change);
    const start = transitions(Promise.resolve());
    document.documentElement.style.setProperty("--motion", "0s");
    revealTheme(document.body, change);
    expect(change).toHaveBeenCalledTimes(2);
    expect(start).not.toHaveBeenCalled();
  });

  it("spreads from the origin and cleans up, also after a skipped transition", async () => {
    for (const finished of [Promise.resolve(), Promise.reject(new Error("skipped"))]) {
      transitions(finished);
      const change = vi.fn();
      revealTheme(document.body, change);
      expect(change).toHaveBeenCalled();
      expect(document.documentElement).toHaveAttribute("data-theme-reveal");
      expect(document.documentElement.style.getPropertyValue("--theme-reveal-x")).toBe("0px");
      await finished.catch(() => undefined);
      expect(document.documentElement).not.toHaveAttribute("data-theme-reveal");
    }
  });

  it("ThemeToggle reveals only when the visible mode changes", () => {
    const start = transitions(Promise.resolve());
    const saveTheme = vi.fn();
    configureReactLib({ saveTheme });
    const onChange = vi.fn();
    const { rerender } = render(<ThemeToggle mode="auto" palette="p" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button"));
    expect(start).not.toHaveBeenCalled();
    rerender(<ThemeToggle mode="light" palette="p" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button"));
    expect(start).toHaveBeenCalled();
    expect(onChange).toHaveBeenLastCalledWith("dark");
    expect(saveTheme).toHaveBeenCalledTimes(2);
  });
});
