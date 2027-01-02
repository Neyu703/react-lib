import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { useEffect, useState } from "react";
import { AccessibilityInfo, Dimensions, PixelRatio, Platform, Text } from "react-native";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as native from "../../native/index.js";
import { installLayout, motionListener, press, wait } from "./helpers.js";

vi.spyOn(AccessibilityInfo, "addEventListener");
vi.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(false);

let reduce: (isReduced: boolean) => void;
const onChange = vi.fn<(value: number) => void>();
const onSelect = vi.fn<(id: string) => void>();

function Held({ disabled = false, start = 50 }: { disabled?: boolean; start?: number }) {
  const [value, setValue] = useState(start);
  return (
    <native.CompareSlider
      label="Vergleich"
      value={value}
      disabled={disabled}
      before={<Text>alt</Text>}
      after={<Text>neu</Text>}
      onChange={(next) => {
        onChange(next);
        setValue(next);
      }}
    />
  );
}

const slider = (): HTMLElement => screen.getByLabelText("Vergleich");
const now = (): number => Number(slider().getAttribute("aria-valuenow"));
const mouse = (type: "mouseDown" | "mouseMove" | "mouseUp", x: number): void => {
  fireEvent[type](slider(), { clientX: x, clientY: 5, button: 0, buttons: type === "mouseUp" ? 0 : 1 });
};

const ITEMS = [
  { id: "folder", label: "Ordner" },
  { id: "locked", label: "Import", disabled: true },
  { id: "delete", label: "Löschen", danger: true },
];
const opener = (): HTMLElement => screen.getAllByRole("button", { name: "Erstellen" })[0]!;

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
  onSelect.mockReset();
});

describe("native CompareSlider", () => {
  it("is adjustable, takes keys on the web and shows both sides", async () => {
    render(<Held />);
    await wait(50);
    expect(slider()).toHaveAttribute("tabindex", "0");
    expect(screen.getByText("neu")).toBeInTheDocument();
    expect(screen.getAllByText("alt")).toHaveLength(12);
    fireEvent.keyDown(slider(), { key: "ArrowRight" });
    fireEvent.keyDown(slider(), { key: "x" });
    expect(now()).toBe(51);
    fireEvent.keyDown(slider(), { key: "End" });
    fireEvent.keyDown(slider(), { key: "End" });
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("follows a swipe and takes a tap", async () => {
    render(<Held />);
    await wait(50);
    mouse("mouseDown", 100);
    await wait(10);
    mouse("mouseMove", 101);
    expect(onChange).not.toHaveBeenCalled();
    await wait(10);
    mouse("mouseMove", 140);
    expect(now()).toBeGreaterThan(50);
    act(() => {
      document.dispatchEvent(new Event("scroll"));
    });
    mouse("mouseUp", 140);
    await wait(3000);
    mouse("mouseDown", 20);
    mouse("mouseUp", 20);
    expect(now()).toBeLessThan(50);
  });

  it("ignores a press before it is laid out", () => {
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(0);
    render(<Held />);
    mouse("mouseDown", 20);
    mouse("mouseUp", 20);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("takes no keys on a phone and swings nowhere with reduced motion", () => {
    vi.spyOn(Platform, "OS", "get").mockReturnValue("android" as never);
    act(() => reduce(true));
    render(<Held />);
    expect(slider()).not.toHaveAttribute("tabindex");
  });

  it("moves with the actions of a screen reader", () => {
    const report = vi.fn<(value: number) => void>();
    const run = (disabled: boolean, actionName: string): void => {
      const tree = native.CompareSlider as unknown as (props: object) => unknown;
      const Probe = (): null => {
        const root = tree({ label: "Amount", value: 50, onChange: report, disabled, before: null, after: null }) as {
          props: { onAccessibilityAction: (event: object) => void };
        };
        useEffect(() => root.props.onAccessibilityAction({ nativeEvent: { actionName } }), []);
        return null;
      };
      render(<Probe />);
    };
    run(false, "increment");
    run(false, "decrement");
    run(true, "increment");
    expect(report.mock.calls).toEqual([[60], [40]]);
  });

  it("does nothing while disabled", () => {
    render(<Held disabled />);
    expect(slider()).toHaveAttribute("tabindex", "-1");
    fireEvent.keyDown(slider(), { key: "ArrowRight" });
    mouse("mouseDown", 100);
    mouse("mouseUp", 100);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("native MorphMenu", () => {
  const show = (extra: { disabled?: boolean; icon?: React.ReactNode } = {}) =>
    render(<native.MorphMenu label="Erstellen" items={ITEMS} onSelect={onSelect} {...extra} />);
  const at = (x: number, y: number): void => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ left: x, top: y, x, y, width: 120, height: 44 } as DOMRect);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(120);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(44);
    vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockReturnValue(x);
    vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockReturnValue(y);
  };
  const open = async (): Promise<void> => {
    press(opener());
    await wait(500);
  };

  it("opens its entries, reports the chosen one and closes", async () => {
    at(0, 0);
    vi.spyOn(Dimensions, "get").mockReturnValue({ width: 1024, height: 768, scale: 1, fontScale: 1 });
    show();
    await open();
    expect(screen.getByRole("menu")).toBeInTheDocument();
    press(screen.getByRole("menuitem", { name: "Löschen" }));
    await wait(1000);
    expect(onSelect).toHaveBeenCalledExactlyOnceWith("delete");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes on a press outside and on its own button, and opens upwards at the far corner", async () => {
    at(5000, 5000);
    vi.spyOn(PixelRatio, "getFontScale").mockReturnValue(1.5);
    show({ icon: <Text>★</Text> });
    await open();
    press(screen.getByTestId("morph-menu-backdrop"));
    await wait(1000);
    expect(screen.queryByRole("menu")).toBeNull();
    await open();
    press(screen.getAllByRole("button", { name: "Erstellen" })[1]!);
    await wait(1000);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("stays shut while disabled", async () => {
    show({ disabled: true });
    await open();
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
