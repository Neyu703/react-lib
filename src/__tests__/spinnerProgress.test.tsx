import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressBar } from "../web/display/ProgressBar.js";
import { Spinner } from "../web/display/Spinner.js";

describe("Spinner", () => {
  it("is a status region with a German default name", () => {
    render(<Spinner />);
    expect(screen.getByRole("status", { name: "Lädt …" }).className).toBe("spinner");
  });

  it("takes its own name and the small variant", () => {
    render(<Spinner label="Sichern" small />);
    expect(screen.getByRole("status", { name: "Sichern" }).className).toBe("spinner spinner-small");
  });
});

describe("ProgressBar", () => {
  it("shows a known share as a width and announces it", () => {
    render(<ProgressBar value={42} label="Export" />);
    const bar = screen.getByRole("progressbar", { name: "Export" });
    expect(bar.getAttribute("aria-valuenow")).toBe("42");
    expect(bar.getAttribute("aria-valuemax")).toBe("100");
    expect(bar.querySelector("span")?.style.width).toBe("42%");
  });

  it("clamps values outside 0 to 100", () => {
    const { rerender } = render(<ProgressBar value={150} label="Export" />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("100");
    rerender(<ProgressBar value={-3} label="Export" />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("0");
  });

  it("without a value it is indeterminate and has no value attributes", () => {
    render(<ProgressBar label="Suche" />);
    const bar = screen.getByRole("progressbar", { name: "Suche" });
    expect(bar.className).toBe("progress-bar progress-bar-indeterminate");
    expect(bar.hasAttribute("aria-valuenow")).toBe(false);
  });
});
