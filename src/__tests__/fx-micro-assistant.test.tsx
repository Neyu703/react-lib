import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { AgentGate, AgentRelay, CallChip, PromptBar, RefineFrame, RewriteDiff, VoicePill, type PromptBarProps } from "../fx/index.js";
import { diffWords } from "../fx/micro/diffWords.js";
import { tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

describe("AgentGate", () => {
  it("asks, then shows the answer", () => {
    const answers = { onAllow: vi.fn(), onDeny: vi.fn(), onAlways: vi.fn() };
    const { rerender } = render(<AgentGate title="Löschen?" detail="rm x" state="asking" {...answers} />);
    for (const name of ["Erlauben", "Ablehnen", "Immer erlauben"]) fireEvent.click(screen.getByRole("button", { name }));
    Object.values(answers).forEach((handler) => expect(handler).toHaveBeenCalledOnce());
    rerender(<AgentGate title="Löschen?" state="allowed" onAllow={() => {}} onDeny={() => {}} />);
    expect(screen.getByRole("group")).toHaveTextContent("Erlaubt");
    expect(screen.queryByText("Immer erlauben")).toBeNull();
    rerender(<AgentGate title="Löschen?" state="denied" onAllow={() => {}} onDeny={() => {}} texts={{ denied: "Nein" }} />);
    expect(screen.getByRole("group")).toHaveTextContent("Nein");
  });
});

describe("AgentRelay", () => {
  const agents = [{ name: "Plan", note: "n" }, { name: "Bau" }, { name: "Test" }];

  it("marks who is done and who works", () => {
    const { container, rerender } = render(<AgentRelay label="Ablauf" agents={agents} active={1} />);
    expect([...container.querySelectorAll("[data-state]")].map((li) => li.getAttribute("data-state"))).toEqual(["done", "active", "waiting"]);
    rerender(<AgentRelay label="Ablauf" agents={agents} active={9} />);
    expect(screen.getByRole("list")).toHaveAttribute("data-done");
    rerender(<AgentRelay label="Ablauf" agents={[]} active={-1} />);
    expect(screen.queryByRole("listitem")).toBeNull();
  });
});

describe("CallChip", () => {
  it("opens only when it has content", () => {
    const { rerender } = render(<CallChip name="ls" status="busy" />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(
      <CallChip name="ls" status="success" meta="1 s">
        out
      </CallChip>,
    );
    const button = screen.getByRole("button");
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
  });
});

describe("RefineFrame and RewriteDiff", () => {
  it("says when it is working", () => {
    const { rerender } = render(<RefineFrame busy>Text</RefineFrame>);
    expect(screen.getByRole("status")).toHaveTextContent("Wird überarbeitet");
    rerender(<RefineFrame busy={false}>Text</RefineFrame>);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("diffs word by word", () => {
    expect(diffWords("a b c", "a x c d")).toEqual([
      { kind: "same", text: "a " },
      { kind: "gone", text: "b " },
      { kind: "new", text: "x " },
      { kind: "same", text: "c " },
      { kind: "new", text: "d" },
    ]);
    expect(diffWords("weg damit", "")).toEqual([{ kind: "gone", text: "weg damit" }]);
    expect(diffWords("", "neu")).toEqual([{ kind: "new", text: "neu" }]);
  });

  it("offers to take or drop the change", () => {
    const onAccept = vi.fn();
    const onReject = vi.fn();
    const { container, rerender } = render(<RewriteDiff before="alt" after="neu" onAccept={onAccept} onReject={onReject} />);
    fireEvent.click(screen.getByRole("button", { name: "Übernehmen" }));
    fireEvent.click(screen.getByRole("button", { name: "Verwerfen" }));
    expect(onAccept).toHaveBeenCalled();
    expect(onReject).toHaveBeenCalled();
    expect(container.querySelector("del")).toHaveTextContent("alt");
    rerender(<RewriteDiff before="gleich alt" after="gleich neu" onAccept={onAccept} />);
    expect(screen.queryByRole("button", { name: "Verwerfen" })).toBeNull();
    rerender(<RewriteDiff before="alt" after="neu" onReject={onReject} />);
    expect(screen.queryByRole("button", { name: "Übernehmen" })).toBeNull();
    rerender(<RewriteDiff before="alt" after="neu" state="accepted" onAccept={onAccept} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("PromptBar", () => {
  const mentions = [{ name: "planer", note: "plant" }, { name: "prüfer" }];

  function Controlled(props: Partial<PromptBarProps>) {
    const [value, setValue] = useState("");
    return <PromptBar label="Frage" onSubmit={() => {}} mentions={mentions} {...props} value={value} onChange={setValue} />;
  }

  const field = (): HTMLTextAreaElement => screen.getByRole("textbox");
  const type = (text: string): void => {
    fireEvent.change(field(), { target: { value: text, selectionStart: text.length } });
  };

  it("sends with Enter or the button, never empty", () => {
    const onSubmit = vi.fn();
    render(<Controlled onSubmit={onSubmit} />);
    const send = screen.getByRole("button", { name: "Senden" });
    fireEvent.keyDown(field(), { key: "Enter" });
    expect(send).toBeDisabled();
    type(" hallo ");
    fireEvent.keyDown(field(), { key: "Enter", shiftKey: true });
    fireEvent.keyDown(field(), { key: "Enter", isComposing: true });
    fireEvent.keyDown(field(), { key: "Tab" });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(field(), { key: "Enter" });
    fireEvent.click(send);
    expect(onSubmit.mock.calls).toEqual([["hallo"], ["hallo"]]);
  });

  it("stops instead while busy", () => {
    const onStop = vi.fn();
    const onSubmit = vi.fn();
    const { rerender } = render(<PromptBar label="F" value="x" onChange={() => {}} onSubmit={onSubmit} busy onStop={onStop} />);
    fireEvent.keyDown(field(), { key: "Enter" });
    fireEvent.click(screen.getByRole("button", { name: "Anhalten" }));
    expect(onStop).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
    rerender(<PromptBar label="F" value="x" onChange={() => {}} onSubmit={onSubmit} busy disabled />);
    expect(screen.getByRole("button", { name: "Anhalten" })).toBeDisabled();
  });

  it("completes a sentence with Tab or the right arrow", () => {
    const suggest = (value: string): string => "Hallo Welt".slice(value.length);
    render(<Controlled suggest={suggest} />);
    type("Hal");
    expect(screen.getByText(/Tab übernimmt/)).toHaveTextContent("lo Welt");
    fireEvent.keyDown(field(), { key: "Tab", shiftKey: true });
    fireEvent.keyDown(field(), { key: "Tab" });
    expect(field()).toHaveValue("Hallo Welt");
    type("Ha");
    fireEvent.keyDown(field(), { key: "ArrowRight" });
    expect(field()).toHaveValue("Hallo Welt");
    type("Ha");
    fireEvent.select(field(), { target: { selectionStart: 0, selectionEnd: 0 } });
    expect(screen.queryByText(/Tab übernimmt/)).toBeNull();
  });

  it("offers mentions after an @ and inserts the picked one", async () => {
    render(<Controlled />);
    type("Frag @p");
    expect(screen.getAllByRole("option")).toHaveLength(2);
    const selected = (): string => screen.getByRole("option", { selected: true }).textContent!;
    fireEvent.keyDown(field(), { key: "ArrowUp" });
    expect(selected()).toBe("@prüfer");
    fireEvent.keyDown(field(), { key: "ArrowDown" });
    expect(selected()).toBe("@planerplant");
    fireEvent.keyDown(field(), { key: "a" });
    fireEvent.keyDown(field(), { key: "Enter" });
    await act(async () => {});
    expect(field()).toHaveValue("Frag @planer ");
    type("@pr");
    fireEvent.keyDown(field(), { key: "Tab" });
    expect(field()).toHaveValue("@prüfer ");
    type("@p");
    const second = screen.getAllByRole("option")[1]!;
    fireEvent.pointerDown(second);
    fireEvent.pointerEnter(second);
    expect(selected()).toBe("@prüfer");
    fireEvent.click(second);
    expect(field()).toHaveValue("@prüfer ");
    type("@p");
    fireEvent.keyDown(field(), { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
    type("@pl");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("works without mentions and keeps its tools", () => {
    render(
      <PromptBar label="F" value="@x" onChange={() => {}} onSubmit={() => {}} placeholder="Los">
        <button type="button">Anhang</button>
      </PromptBar>,
    );
    expect(screen.getByPlaceholderText("Los")).toBeInTheDocument();
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByRole("button", { name: "Anhang" })).toBeInTheDocument();
  });
});

describe("VoicePill", () => {
  const handlers = () => ({ onStart: vi.fn(), onStop: vi.fn(), onCancel: vi.fn() });

  it("opens while recording, draws the level and counts", () => {
    const on = handlers();
    const { container, rerender } = render(<VoicePill recording={false} {...on} />);
    fireEvent.click(screen.getByRole("button", { name: "Sprechen" }));
    expect(on.onStart).toHaveBeenCalled();
    rerender(<VoicePill recording level={3} {...on} />);
    tick(62000);
    expect(screen.getByRole("timer")).toHaveTextContent("1:01");
    const bars = container.querySelectorAll("i");
    expect(bars).toHaveLength(24);
    expect(bars[23]!.style.getPropertyValue("--fx-level")).toBe("1");
    fireEvent.click(screen.getByRole("button", { name: "Aufnahme beenden" }));
    fireEvent.click(screen.getByRole("button", { name: "Aufnahme verwerfen" }));
    expect(on.onStop).toHaveBeenCalled();
    expect(on.onCancel).toHaveBeenCalled();
  });
});
