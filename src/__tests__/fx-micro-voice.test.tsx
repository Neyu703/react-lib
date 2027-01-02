import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SignalOrb, VoiceGlow, type OrbState } from "../fx/index.js";
import { reduce, tick, useFakeFrames } from "./fxHelpers.js";

useFakeFrames();

const states: OrbState[] = ["idle", "listening", "thinking", "searching", "speaking"];

function context() {
  const ctx = {
    canvas: null as HTMLCanvasElement | null,
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    fillStyle: "",
    globalAlpha: 1,
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (this: HTMLCanvasElement) {
    ctx.canvas = this;
    return ctx as never;
  });
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(100);
  vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(100);
  return ctx;
}

describe("SignalOrb with dots", () => {
  it("moves the swarm in every state", () => {
    const ctx = context();
    const { container, rerender } = render(<SignalOrb state="idle" variant="dots" level={0.5} />);
    expect(container.querySelectorAll("i")).toHaveLength(0);
    for (const state of states) {
      rerender(<SignalOrb state={state} variant="dots" level={0.5} />);
      ctx.arc.mockClear();
      tick(100);
      expect(ctx.arc).toHaveBeenCalled();
    }
    expect(screen.getByRole("status")).toHaveAttribute("data-variant", "dots");
  });

  it("names the search and draws one still picture per change with reduced motion", () => {
    reduce(true);
    const ctx = context();
    const { rerender } = render(<SignalOrb state="searching" variant="dots" />);
    expect(screen.getByRole("status")).toHaveTextContent("Sucht");
    const still = ctx.arc.mock.calls.length;
    tick(500);
    expect(ctx.arc.mock.calls.length).toBe(still);
    rerender(<SignalOrb state="listening" variant="dots" level={1} />);
    expect(ctx.arc.mock.calls.length).toBeGreaterThan(still);
  });
});

describe("VoiceGlow", () => {
  it("lights up with the level kept between 0 and 1, only while active", () => {
    const { container, rerender } = render(
      <VoiceGlow>
        <input aria-label="Text" />
      </VoiceGlow>,
    );
    const root = container.firstChild as HTMLElement;
    expect(root).not.toHaveAttribute("data-active");
    expect(root.style.getPropertyValue("--fx-level")).toBe("0");
    rerender(
      <VoiceGlow active level={3}>
        <input aria-label="Text" />
      </VoiceGlow>,
    );
    expect(root).toHaveAttribute("data-active");
    expect(root.style.getPropertyValue("--fx-level")).toBe("1");
    expect(screen.getByLabelText("Text")).toBeInTheDocument();
  });
});
