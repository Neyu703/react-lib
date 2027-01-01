import { createEvent, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { acceptsFile, FileDrop } from "../web/inputs/FileDrop.js";

const csv = new File(["a"], "Daten.CSV", { type: "text/csv" });
const png = new File(["b"], "bild.png", { type: "image/png" });
const area = () => screen.getByLabelText("Datei").closest("label")!;
const transfer = (...files: File[]) => ({ dataTransfer: { files, dropEffect: "" } });

// jsdom has no DragEvent and drops relatedTarget
const leaveTo = (target: Element) => {
  const event = createEvent.dragLeave(area());
  Object.defineProperty(event, "relatedTarget", { value: target });
  fireEvent(area(), event);
};

describe("FileDrop", () => {
  it.each([
    [csv, undefined, true],
    [csv, ".txt, .csv", true],
    [png, ".csv", false],
    [png, "image/*", true],
    [png, "image/png", true],
    [png, "image/jpeg", false],
  ])("matches %o against %s", (file, accept, fits) => expect(acceptsFile(file, accept)).toBe(fits));

  it("takes picked files and lets the same one be picked again", () => {
    const onFiles = vi.fn();
    render(<FileDrop label="Datei" onFiles={onFiles} className="mine" />);
    const input = screen.getByLabelText<HTMLInputElement>("Datei");
    fireEvent.change(input, { target: { files: [csv] } });
    expect(onFiles).toHaveBeenCalledWith([csv]);
    expect(input.value).toBe("");
    fireEvent.change(input, { target: { files: null } });
    expect(onFiles).toHaveBeenCalledTimes(1);
  });

  it("marks the area while files hover over it", () => {
    render(<FileDrop label="Datei" onFiles={vi.fn()} />);
    fireEvent.dragOver(area(), transfer(csv));
    expect(area()).toHaveAttribute("data-over");
    leaveTo(screen.getByText("Datei"));
    expect(area()).toHaveAttribute("data-over");
    leaveTo(document.body);
    expect(area()).not.toHaveAttribute("data-over");
  });

  it("refuses wrong and too many files, and clears the message after a good drop", () => {
    const onFiles = vi.fn();
    render(<FileDrop label="Datei" accept=".csv" onFiles={onFiles} />);
    fireEvent.drop(area(), transfer(png));
    expect(screen.getByRole("alert")).toHaveTextContent("Dieser Dateityp passt hier nicht.");
    fireEvent.drop(area(), transfer(csv, csv));
    expect(screen.getByRole("alert")).toHaveTextContent("Bitte nur eine Datei.");
    expect(onFiles).not.toHaveBeenCalled();
    fireEvent.drop(area(), transfer(csv));
    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
    expect(onFiles).toHaveBeenCalledWith([csv]);
  });

  it("passes on the fitting ones of several", () => {
    const onFiles = vi.fn();
    render(<FileDrop label="Datei" accept=".csv" multiple onFiles={onFiles} />);
    fireEvent.drop(area(), transfer(csv, png));
    expect(onFiles).toHaveBeenCalledWith([csv]);
  });

  it("takes nothing while busy and shows the app's error", () => {
    const onFiles = vi.fn();
    render(<FileDrop label="Datei" busy error="Nicht lesbar" onFiles={onFiles} />);
    fireEvent.dragOver(area(), transfer(csv));
    expect(area()).not.toHaveAttribute("data-over");
    fireEvent.drop(area(), transfer(csv));
    expect(onFiles).not.toHaveBeenCalled();
    expect(area()).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Nicht lesbar");
  });
});
