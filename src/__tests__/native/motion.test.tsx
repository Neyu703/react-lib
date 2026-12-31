import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { AccessibilityInfo, Animated, Dimensions, Text } from "react-native";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as native from "../../native/index.js";
import { holdAnimations, installLayout, motionListener, press, wait } from "./helpers.js";

vi.spyOn(AccessibilityInfo, "addEventListener");
vi.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(false);

// The lib subscribes once, with the first part that moves.
let reduce: (isReduced: boolean) => void;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "Date", "performance"] });
  installLayout(206);
  renderHook(() => native.useReducedMotion());
  reduce ??= motionListener();
});

afterEach(() => {
  act(() => reduce(false));
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const width = (value: number): void => {
  vi.spyOn(Dimensions, "get").mockReturnValue({ width: value, height: 800, scale: 1, fontScale: 1 });
};
const transform = (element: Element): string => (element as HTMLElement).style.transform;

it("follows the system's wish for less movement", () => {
  const { result, unmount } = renderHook(() => native.useReducedMotion());
  expect(result.current).toBe(false);
  act(() => reduce(true));
  expect(result.current).toBe(true);
  unmount();
});

describe("usePresence", () => {
  it("stays mounted until it has closed", () => {
    const animation = holdAnimations();
    const onClosed = vi.fn();
    const { result, rerender } = renderHook(({ open }) => native.usePresence(open, { onClosed }), { initialProps: { open: false } });
    expect(result.current.isMounted).toBe(false);
    rerender({ open: true });
    expect(result.current).toMatchObject({ isMounted: true, isSettled: false });
    animation.end();
    expect(result.current.isSettled).toBe(true);
    rerender({ open: false });
    expect(result.current).toMatchObject({ isMounted: true, isSettled: false });
    animation.end();
    expect(result.current.isMounted).toBe(false);
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  it("can start open, and ignores the end of a run that was turned round", () => {
    const animation = holdAnimations();
    const { result, rerender } = renderHook(({ open }) => native.usePresence(open, { startsOpen: true }), { initialProps: { open: true } });
    expect(result.current.isSettled).toBe(true);
    rerender({ open: false });
    animation.end(false);
    expect(result.current.isMounted).toBe(true);
    rerender({ open: true });
    animation.end();
    expect(result.current).toMatchObject({ isMounted: true, isSettled: true });
    rerender({ open: false });
    animation.end();
    expect(result.current.isMounted).toBe(false);
  });
});

describe("ProgressBar", () => {
  it("moves a full-width fill to the percentage, clamped", async () => {
    render(<native.ProgressBar value={150} label="Export" scale={2} />);
    const bar = screen.getByRole("progressbar", { name: "Export" });
    expect(bar).toHaveAttribute("aria-valuenow", "100");
    await wait(800);
    expect(screen.getByTestId("progress-fill").style.width).toBe("206px");
    expect(transform(screen.getByTestId("progress-fill"))).toBe("translateX(0px)");
  });

  it("sweeps while the share is unknown, and stops once it is known", async () => {
    const stop = vi.fn();
    const loop = vi.spyOn(Animated, "loop").mockReturnValue({ start: vi.fn(), stop, reset: vi.fn() } as never);
    const { rerender } = render(<native.ProgressBar label="Search" />);
    await wait(20);
    expect(loop).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
    expect(Number.parseFloat(screen.getByTestId("progress-fill").style.width)).toBeCloseTo(72.1);
    rerender(<native.ProgressBar label="Search" value={10} />);
    expect(stop).toHaveBeenCalled();
  });

  it("stands still with less movement", async () => {
    act(() => reduce(true));
    const loop = vi.spyOn(Animated, "loop");
    const { rerender } = render(<native.ProgressBar label="Search" />);
    await wait(20);
    expect(loop).not.toHaveBeenCalled();
    rerender(<native.ProgressBar label="Search" value={50} />);
    await wait(50);
    expect(transform(screen.getByTestId("progress-fill"))).toBe("translateX(-103px)");
  });
});

describe("Segmented", () => {
  const options = [
    ["a", "One"],
    ["b", "Two"],
  ] as const;

  it("slides its marker to the picked option", async () => {
    const onPick = vi.fn();
    const { rerender } = render(<native.Segmented id="s" label="Size" options={options} value="a" onPick={onPick} />);
    await wait(20);
    expect(screen.getByRole("radiogroup", { name: "Size" })).toHaveAttribute("id", "s");
    press(screen.getByRole("radio", { name: "Two" }));
    expect(onPick).toHaveBeenCalledExactlyOnceWith("b");
    rerender(<native.Segmented id="s" label="Size" options={options} value="b" onPick={onPick} scale={1.5} />);
    await wait(400);
    expect(screen.getByTestId("segment-marker").style.width).toBe("100px");
    expect(transform(screen.getByTestId("segment-marker"))).toBe("translateX(100px)");
    expect(screen.getByRole("radio", { name: "Two" })).toHaveAttribute("aria-checked", "true");
  });

  it("jumps with less movement, and hides the marker when nothing is picked", async () => {
    act(() => reduce(true));
    const { rerender } = render(<native.Segmented<string> id="s" label="Size" options={options} value="b" onPick={vi.fn()} />);
    await wait(20);
    expect(screen.getByTestId("segment-marker")).toBeInTheDocument();
    rerender(<native.Segmented<string> id="s" label="Size" options={options} value="none" onPick={vi.fn()} />);
    expect(screen.queryByTestId("segment-marker")).toBeNull();
  });
});

it("moves the knob of a switch, at once with less movement", async () => {
  const { rerender } = render(
    <native.Switch checked={false} onChange={vi.fn()}>
      Notify
    </native.Switch>,
  );
  const knob = screen.getByRole("switch").firstElementChild!.firstElementChild!;
  rerender(
    <native.Switch checked onChange={vi.fn()}>
      Notify
    </native.Switch>,
  );
  await wait(300);
  expect(transform(knob)).toBe("translateX(20px)");
  act(() => reduce(true));
  rerender(
    <native.Switch checked={false} onChange={vi.fn()}>
      Notify
    </native.Switch>,
  );
  await wait(20);
  expect(transform(knob)).toBe("translateX(0px)");
});

describe("Sheet", () => {
  const sheet = (open: boolean, onClose = vi.fn(), tall = false) => (
    <native.Sheet open={open} onClose={onClose} title={open ? "Title" : ""} closeLabel="Close" tall={tall}>
      {open ? <Text>Body</Text> : null}
    </native.Sheet>
  );

  it.each([
    [390, "40px"],
    [1200, "16px"],
  ])("keeps clear of the system bar only at the bottom edge (%i wide)", async (value, padding) => {
    width(value);
    native.configureNativeUi({ bottomInset: 24 });
    render(sheet(true));
    await wait(400);
    let node: Element | null = screen.getByText("Title");
    while (node && getComputedStyle(node).maxHeight !== "88%") node = node.parentElement;
    expect(getComputedStyle(node!).paddingBottom).toBe(padding);
    native.configureNativeUi({ bottomInset: 0 });
  });

  it("keeps its last content while it closes, then unmounts", () => {
    width(390);
    const animation = holdAnimations();
    const { rerender } = render(sheet(true));
    animation.end();
    rerender(sheet(false));
    expect(screen.getByText("Title")).toBeInTheDocument();
    expect(screen.getByText("Body")).toBeInTheDocument();
    animation.end();
    expect(screen.queryByText("Body")).toBeNull();
  });

  it("closes by its button, the backdrop and the back button, not by a press inside", async () => {
    width(390);
    act(() => reduce(true));
    const onClose = vi.fn();
    render(sheet(true, onClose, true));
    await wait(50);
    press(screen.getByText("Body"));
    expect(onClose).not.toHaveBeenCalled();
    press(screen.getByRole("button", { name: "Close" }));
    press(screen.getByTestId("sheet-backdrop"));
    fireEvent.keyUp(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});

describe("Select", () => {
  const options = [
    ["a", "One"],
    ["b", "Two"],
    ["c", "Three", true],
  ] as const;

  it("names what is chosen and picks from a sheet", async () => {
    width(390);
    const onChange = vi.fn();
    render(<native.Select id="s" label="Size" value="a" options={options} onChange={onChange} />);
    const field = screen.getByRole("button", { name: "Size: One" });
    press(field);
    await wait(400);
    expect(field).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menuitem", { name: "One" })).toHaveAttribute("aria-selected", "true");
    press(screen.getByRole("menuitem", { name: "Three" }));
    expect(onChange).not.toHaveBeenCalled();
    press(screen.getByRole("menuitem", { name: "Two" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("b");
    await wait(400);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("closes without picking, and shows nothing for an unknown value", async () => {
    width(390);
    const onChange = vi.fn();
    const { rerender } = render(<native.Select<string> id="s" label="Size" value="x" options={options} onChange={onChange} closeLabel="Close" />);
    press(screen.getByRole("button", { name: "Size:" }));
    await wait(400);
    press(screen.getByRole("button", { name: "Close" }));
    await wait(400);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
    rerender(<native.Select<string> id="s" label="Size" value="a" options={options} onChange={onChange} disabled />);
    press(screen.getByRole("button", { name: "Size: One" }));
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
