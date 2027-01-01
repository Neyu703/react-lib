import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { Checkbox, CodeInput, GlideList, RadioGroup, Rating, ScrubField, SecretField, Slider, type SliderProps } from "../fx/index.js";
import { Segmented } from "../web/inputs/Segmented.js";
import { Switch } from "../web/inputs/Switch.js";
import { pointer, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

describe("Switch and Segmented variants", () => {
  it("mark themselves for their style", () => {
    const { container } = render(
      <>
        <Switch variant="squish" checked onChange={() => {}}>
          An
        </Switch>
        <Segmented id="s" variant="rubber" label="Zeit" value="a" onPick={() => {}} options={[["a", "A"]]} />
      </>,
    );
    expect(container.querySelector(".switch")).toHaveAttribute("data-variant", "squish");
    expect(container.querySelector(".segmented")).toHaveAttribute("data-variant", "rubber");
  });
});

describe("Checkbox and RadioGroup", () => {
  it("report the new choice", () => {
    const onCheck = vi.fn();
    const onPick = vi.fn();
    render(
      <>
        <Checkbox checked={false} onChange={onCheck}>
          Fertig
        </Checkbox>
        <RadioGroup label="Tarif" value="a" onChange={onPick} options={[["a", "Frei"], ["b", "Pro"]]} />
      </>,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Fertig" }));
    fireEvent.click(screen.getByRole("radio", { name: "Pro" }));
    expect(onCheck).toHaveBeenCalledWith(true);
    expect(onPick).toHaveBeenCalledWith("b");
  });
});

describe("GlideList", () => {
  const options: [string, string, string?][] = [["a", "Aachen", "1"], ["b", "Bonn"], ["c", "Celle"]];

  it("walks with the keys and picks with the pointer or Enter", () => {
    const onChange = vi.fn();
    render(<GlideList label="Stadt" value="b" onChange={onChange} options={options} />);
    const list = screen.getByRole("listbox");
    const active = (): string => document.getElementById(list.getAttribute("aria-activedescendant")!)!.textContent!;
    expect(active()).toBe("Bonn");
    fireEvent.keyDown(list, { key: "ArrowDown" });
    fireEvent.keyDown(list, { key: "ArrowDown" });
    expect(active()).toBe("Celle");
    fireEvent.keyDown(list, { key: "Home" });
    fireEvent.keyDown(list, { key: "ArrowUp" });
    expect(active()).toBe("Aachen1");
    fireEvent.keyDown(list, { key: "End" });
    fireEvent.keyDown(list, { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith("c");
    fireEvent.keyDown(list, { key: " " });
    fireEvent.keyDown(list, { key: "x" });
    fireEvent.pointerLeave(list);
    expect(active()).toBe("Bonn");
    fireEvent.pointerEnter(screen.getAllByRole("option")[0]!);
    expect(active()).toBe("Aachen1");
    fireEvent.blur(list);
    fireEvent.click(screen.getByText("Aachen"));
    expect(onChange).toHaveBeenLastCalledWith("a");
  });

  it("copes with no options", () => {
    const onChange = vi.fn();
    render(<GlideList label="Leer" value="" onChange={onChange} options={[]} />);
    const list = screen.getByRole("listbox");
    expect(list).not.toHaveAttribute("aria-activedescendant");
    fireEvent.keyDown(list, { key: "Enter" });
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("Slider", () => {
  function Controlled({ start, ...rest }: { start: SliderProps["value"] } & Partial<SliderProps>) {
    const [value, setValue] = useState(start);
    return <Slider label="Preis" {...rest} value={value} onChange={setValue} />;
  }

  it("moves one thumb and shows it is being held", () => {
    const { container } = render(<Controlled start={10} />);
    const input = screen.getByRole("slider", { name: "Preis" });
    fireEvent.pointerDown(input);
    expect(container.firstChild).toHaveAttribute("data-active");
    fireEvent.change(input, { target: { value: "60" } });
    fireEvent.pointerUp(input);
    fireEvent.pointerDown(input);
    fireEvent.pointerCancel(input);
    expect(container.firstChild).not.toHaveAttribute("data-active");
    expect(container.querySelector("output")).toHaveTextContent("60");
  });

  it("keeps two thumbs from crossing", () => {
    const { container } = render(<Controlled start={[60, 80]} format={(n) => `${n} €`} />);
    const low = screen.getByRole("slider", { name: "Preis von" });
    const high = screen.getByRole("slider", { name: "Preis bis" });
    expect(low).toHaveStyle({ zIndex: "2" });
    fireEvent.change(low, { target: { value: "90" } });
    expect(container.querySelector("output")).toHaveTextContent("80 € – 80 €");
    fireEvent.change(low, { target: { value: "10" } });
    fireEvent.change(high, { target: { value: "5" } });
    expect(container.querySelector("output")).toHaveTextContent("10 € – 10 €");
  });

  it("survives an empty span", () => {
    const { container } = render(<Controlled start={5} min={5} max={5} disabled />);
    expect(container.firstChild).toHaveAttribute("data-disabled");
  });
});

describe("ScrubField", () => {
  function Controlled({ disabled = false, step = 0.5 }) {
    const [value, setValue] = useState(10);
    return <ScrubField label="Breite" value={value} onChange={setValue} min={5} max={20} step={step} unit="px" disabled={disabled} />;
  }

  it("changes by dragging the label and stays inside the limits", () => {
    Element.prototype.setPointerCapture = vi.fn();
    render(<Controlled />);
    const label = screen.getByText("Breite");
    const input = screen.getByRole("spinbutton");
    pointer(label, "pointermove", { x: 100 });
    pointer(label, "pointerdown", { x: 0 });
    pointer(label, "pointermove", { x: 2 });
    pointer(label, "pointermove", { x: 12 });
    expect(input).toHaveValue(11);
    pointer(label, "pointermove", { x: 900 });
    expect(input).toHaveValue(20);
    pointer(label, "pointerup");
    pointer(label, "pointermove", { x: 0 });
    expect(input).toHaveValue(20);
  });

  it("takes typed numbers and clamps the rest on leaving", () => {
    render(<Controlled step={1} />);
    const input = screen.getByRole("spinbutton");
    fireEvent.change(input, { target: { value: "12" } });
    expect(input).toHaveValue(12);
    fireEvent.change(input, { target: { value: "99" } });
    fireEvent.blur(input);
    expect(input).toHaveValue(20);
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.blur(input);
    expect(input).toHaveValue(20);
    fireEvent.change(input, { target: { value: "1" } });
    fireEvent.blur(input);
    expect(input).toHaveValue(5);
  });

  it("ignores the handle when disabled and works without limits", () => {
    const onChange = vi.fn();
    render(
      <>
        <Controlled disabled />
        <ScrubField label="Frei" value={1} onChange={onChange} />
      </>,
    );
    pointer(screen.getByText("Breite"), "pointerdown");
    expect(screen.getByLabelText("Breite")).toBeDisabled();
    expect(screen.getByLabelText("Frei")).not.toHaveAttribute("min");
    expect(screen.getByLabelText("Frei")).not.toHaveAttribute("max");
  });
});

describe("CodeInput", () => {
  function Controlled({ onComplete, kind }: { onComplete: (code: string) => void; kind?: "letters" }) {
    const [value, setValue] = useState("");
    return <CodeInput label="Code" length={3} value={value} onChange={setValue} onComplete={onComplete} {...(kind ? { kind } : {})} />;
  }

  it("keeps only digits and reports a full code once", () => {
    const onComplete = vi.fn();
    const { container } = render(<Controlled onComplete={onComplete} />);
    const input = screen.getByRole("textbox", { name: "Code" }) as HTMLInputElement;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "1a" } });
    fireEvent.change(input, { target: { value: "1b" } });
    expect(container.querySelectorAll("[data-active]")).toHaveLength(1);
    fireEvent.select(input);
    expect(input.selectionStart).toBe(1);
    fireEvent.change(input, { target: { value: "12345" } });
    expect(onComplete).toHaveBeenCalledExactlyOnceWith("123");
    fireEvent.blur(input);
    expect(container.querySelector("[data-active]")).toBeNull();
  });

  it("writes letters in capitals and can be marked wrong", () => {
    render(<Controlled onComplete={() => {}} kind="letters" />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "a-ü" } });
    expect(screen.getByRole("textbox")).toHaveValue("AÜ");
    render(<CodeInput label="Falsch" value="" onChange={() => {}} invalid disabled />);
    expect(screen.getByRole("textbox", { name: "Falsch" })).toHaveAttribute("aria-invalid", "true");
  });
});

describe("Rating", () => {
  it("peeks on hover and picks on click", () => {
    const onChange = vi.fn();
    const { container } = render(<Rating label="Note" value={0} onChange={onChange} />);
    expect(container).toHaveTextContent("Noch offen");
    fireEvent.pointerEnter(screen.getByRole("radio", { name: "Gut" }).parentElement!);
    expect(container.querySelectorAll("[data-on]")).toHaveLength(4);
    fireEvent.pointerLeave(screen.getByRole("group"));
    expect(container.querySelectorAll("[data-on]")).toHaveLength(0);
    fireEvent.click(screen.getByRole("radio", { name: "Okay" }));
    expect(onChange).toHaveBeenCalledWith(3);
  });

  it("does not peek when disabled", () => {
    const { container } = render(<Rating label="Note" value={2} onChange={() => {}} captions={["a", "b"]} disabled />);
    fireEvent.pointerEnter(screen.getByRole("radio", { name: "a" }).parentElement!);
    expect(container.querySelectorAll("[data-on]")).toHaveLength(2);
  });
});

describe("SecretField", () => {
  it("shows the value for a while", () => {
    const onChange = vi.fn();
    render(<SecretField label="Schlüssel" value="abc" onChange={onChange} hideAfterMs={1000} copyable />);
    const input = screen.getByLabelText("Schlüssel");
    const eye = screen.getByRole("button", { name: "Anzeigen" });
    fireEvent.change(input, { target: { value: "abcd" } });
    expect(onChange).toHaveBeenCalledWith("abcd");
    fireEvent.click(eye);
    expect(input).toHaveAttribute("type", "text");
    tick(1000);
    expect(input).toHaveAttribute("type", "password");
    fireEvent.click(eye);
    fireEvent.click(eye);
    expect(input).toHaveAttribute("type", "password");
    expect(screen.getByRole("button", { name: "Kopieren" })).toBeInTheDocument();
  });

  it("is read only without a handler and can stay shown", async () => {
    render(<SecretField label="Token" value="x" hideAfterMs={0} />);
    const input = screen.getByLabelText("Token");
    expect(input).toHaveAttribute("readonly");
    fireEvent.change(input, { target: { value: "y" } });
    fireEvent.click(screen.getByRole("button"));
    await act(() => vi.advanceTimersByTimeAsync(60000));
    expect(input).toHaveAttribute("type", "text");
  });
});
