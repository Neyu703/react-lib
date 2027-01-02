import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { useEffect, useState } from "react";
import { AccessibilityInfo, Platform } from "react-native";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as native from "../../native/index.js";
import { installLayout, motionListener, wait } from "./helpers.js";

vi.spyOn(AccessibilityInfo, "addEventListener");
vi.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(false);

let reduce: (isReduced: boolean) => void;
const onChange = vi.fn<(value: number) => void>();

function Held({ disabled = false }: { disabled?: boolean }) {
  const [value, setValue] = useState(50);
  return (
    <native.RulerDial
      label="Gewicht"
      value={value}
      disabled={disabled}
      onChange={(next) => {
        onChange(next);
        setValue(next);
      }}
    />
  );
}

const dial = (): HTMLElement => screen.getByLabelText("Gewicht");
const now = (): number => Number(dial().getAttribute("aria-valuenow"));
const mouse = (type: "mouseDown" | "mouseMove" | "mouseUp", x: number): void => {
  fireEvent[type](dial(), { clientX: x, clientY: 5, button: 0, buttons: type === "mouseUp" ? 0 : 1 });
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "Date"] });
  installLayout(200);
  renderHook(() => native.useReducedMotion());
  reduce ??= motionListener();
});

afterEach(() => {
  act(() => reduce(false));
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  onChange.mockReset();
});

describe("native RulerDial", () => {
  it("is adjustable and takes keys on the web", () => {
    render(<Held />);
    expect(dial()).toHaveAttribute("tabindex", "0");
    fireEvent.keyDown(dial(), { key: "ArrowRight" });
    expect(now()).toBe(51);
    fireEvent.keyDown(dial(), { key: "a" });
    expect(now()).toBe(51);
  });

  it("takes no keys on a phone, where the screen reader steps it", () => {
    vi.spyOn(Platform, "OS", "get").mockReturnValue("android" as never);
    render(<Held />);
    expect(dial()).not.toHaveAttribute("tabindex");
  });

  it("follows a swipe and coasts on", async () => {
    render(<Held />);
    mouse("mouseDown", 100);
    await wait(10);
    mouse("mouseMove", 70);
    await wait(10);
    mouse("mouseMove", 40);
    expect(now()).toBeGreaterThan(50);
    const held = now();
    mouse("mouseUp", 40);
    await wait(5000);
    expect(now()).toBeGreaterThan(held);
  });

  it("settles without coasting with reduced motion", async () => {
    render(<Held />);
    act(() => reduce(true));
    mouse("mouseDown", 100);
    await wait(10);
    mouse("mouseMove", 76);
    mouse("mouseUp", 76);
    const held = now();
    await wait(2000);
    expect(now()).toBe(held);
  });

  it("takes a tapped number", async () => {
    render(<Held />);
    mouse("mouseDown", 160);
    await wait(10);
    mouse("mouseMove", 161);
    mouse("mouseUp", 161);
    await wait(1000);
    expect(now()).toBeGreaterThan(50);
  });

  it("keeps a sideways swipe, and settles when the system takes the gesture away", async () => {
    render(<Held />);
    mouse("mouseDown", 100);
    await wait(10);
    mouse("mouseMove", 40);
    const held = now();
    // Asked for by a scrolling page: refused once the finger has moved
    act(() => {
      document.dispatchEvent(new Event("scroll"));
    });
    await wait(10);
    mouse("mouseMove", 16);
    expect(now()).toBeGreaterThan(held);
    // Taken without asking
    act(() => {
      fireEvent.blur(dial());
    });
    await wait(5000);
    const settled = now();
    mouse("mouseMove", 100);
    expect(now()).toBe(settled);
  });

  it("moves with the actions of a screen reader", () => {
    const report = vi.fn<(value: number) => void>();
    const run = (disabled: boolean, actionName: string): void => {
      const tree = native.RulerDial as unknown as (props: object) => unknown;
      const Probe = (): null => {
        const root = tree({ label: "Amount", value: 5, onChange: report, disabled }) as {
          props: { onAccessibilityAction: (event: object) => void };
        };
        // After rendering: stepping sets state
        useEffect(() => root.props.onAccessibilityAction({ nativeEvent: { actionName } }), []);
        return null;
      };
      render(<Probe />);
    };
    run(false, "increment");
    run(false, "decrement");
    run(true, "increment");
    expect(report.mock.calls).toEqual([[6], [4]]);
  });

  it("does nothing while disabled", () => {
    render(<Held disabled />);
    expect(dial()).toHaveAttribute("tabindex", "-1");
    fireEvent.keyDown(dial(), { key: "ArrowRight" });
    mouse("mouseDown", 100);
    mouse("mouseMove", 40);
    mouse("mouseUp", 40);
    expect(onChange).not.toHaveBeenCalled();
  });
});
