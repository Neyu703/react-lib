import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { NumberField, parseNumber, type NumberFieldProps } from "../web/inputs/NumberField.js";

const onChange = vi.fn();
function Harness({ start = null, ...props }: Partial<NumberFieldProps> & { start?: number | null }) {
  const [value, setValue] = useState(start);
  return (
    <>
      <NumberField label="Gewicht" {...props} value={value} onChange={(next) => { onChange(next); setValue(next); }} />
      <button type="button" onClick={() => setValue(7)}>Sieben</button>
    </>
  );
}
const field = () => screen.getByLabelText<HTMLInputElement>("Gewicht");
const type = (text: string) => fireEvent.change(field(), { target: { value: text } });
const error = () => screen.getByRole("alert").textContent;

describe("NumberField", () => {
  it.each([
    ["1,5", 1.5], ["1.5", 1.5], ["1.234,5", 1234.5], ["1 234", 1234], ["-3", -3], [",5", 0.5], ["1,", 1],
    ["", null], ["abc", null], ["1,2,3", null], ["1.2.3", null],
  ])("reads %s", (text, number) => expect(parseNumber(text)).toBe(number));

  it("keeps the text while typing and tidies it on leaving", () => {
    render(<Harness id="weight" unit="kg" className="mine" />);
    type("1.");
    expect(field().value).toBe("1.");
    type("1.50");
    expect(onChange).toHaveBeenLastCalledWith(1.5);
    fireEvent.blur(field());
    expect(field().value).toBe("1,5");
    fireEvent.click(screen.getByText("Sieben"));
    expect(field().value).toBe("7");
  });

  it("reports null for anything invalid and explains it after leaving", () => {
    render(<Harness start={5} min={1} max={10} required />);
    type("50");
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(error()).toBe("");
    fireEvent.blur(field());
    expect(field().value).toBe("50");
    expect(error()).toBe("Zwischen 1 und 10.");
    type("x");
    expect(error()).toBe("Bitte eine Zahl eingeben.");
    type(" ");
    expect(error()).toBe("Bitte ausfüllen.");
    type("6");
    expect(error()).toBe("");
  });

  it("names a single limit and accepts an empty optional field", () => {
    const { rerender } = render(<Harness key="min" min={1} />);
    type("0");
    fireEvent.blur(field());
    expect(error()).toBe("Mindestens 1.");
    type("");
    expect(error()).toBe("");
    rerender(<Harness key="max" max={3} />);
    type("4");
    fireEvent.blur(field());
    expect(error()).toBe("Höchstens 3.");
  });

  it("steps with the arrow keys within the limits", () => {
    render(<Harness max={0.3} step={0.1} />);
    const press = (key: string) => fireEvent.keyDown(field(), { key });
    press("ArrowUp"); press("ArrowUp"); press("ArrowUp"); press("ArrowUp");
    expect(field().value).toBe("0,3");
    press("ArrowDown"); press("a");
    expect(field().value).toBe("0,2");
  });
});
