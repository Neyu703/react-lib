import { act, fireEvent, render, screen } from "@testing-library/react";
import { AccessibilityInfo, Animated, Platform, Text } from "react-native";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as native from "../../native/index.js";
import { holdAnimations, installLayout, motionListener, press, wait } from "./helpers.js";

vi.spyOn(AccessibilityInfo, "addEventListener");
vi.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(false);

let reduce: (isReduced: boolean) => void;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "Date", "performance"] });
  installLayout(206);
  render(<native.Skeleton />).unmount();
  reduce ??= motionListener();
});

afterEach(() => {
  act(() => reduce(false));
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const css = (element: Element): CSSStyleDeclaration => getComputedStyle(element);
const label = (element: Element): string | null => element.getAttribute("aria-label");

it("keeps the words an app does not name", () => {
  native.configureNativeUi({ texts: { less: "Less" } });
  render(<native.Stepper label="Amount" value={1} onChange={vi.fn()} />);
  expect(screen.getAllByRole("button").map(label)).toEqual(["Less", "Mehr"]);
  native.configureNativeUi({ texts: { less: "Weniger" } });
});

it("announces a pill only when asked", () => {
  const { rerender } = render(<native.StatusPill tone="ok">Up</native.StatusPill>);
  expect(screen.queryByRole("status")).toBeNull();
  rerender(
    <native.StatusPill tone="fail" live>
      Down
    </native.StatusPill>,
  );
  expect(screen.getByRole("status")).toHaveTextContent("Down");
});

it("names a spinner", () => {
  render(
    <>
      <native.Spinner />
      <native.Spinner small label="Saving" />
    </>,
  );
  expect(screen.getAllByRole("progressbar").map(label)).toEqual(["Lädt …", "Saving"]);
});

describe("placeholders", () => {
  it("pulse, or stand still with reduced motion", () => {
    const loop = vi.spyOn(Animated, "loop");
    render(<native.Skeleton width={40} circle />).unmount();
    expect(loop).toHaveBeenCalledTimes(1);
    act(() => reduce(true));
    render(<native.Skeleton height={20} radius={9} />);
    expect(loop).toHaveBeenCalledTimes(1);
    expect(css(screen.getByTestId("skeleton"))).toMatchObject({ height: "20px", borderTopLeftRadius: "9px" });
  });

  it("make way for the content", () => {
    const { rerender } = render(<native.Loading loading>Done</native.Loading>);
    expect(label(screen.getByRole("status"))).toBe("Lädt …");
    expect(screen.getAllByTestId("skeleton")).toHaveLength(3);
    rerender(
      <native.Loading loading label="Loading plan" fallback={<native.SkeletonGrid rows={2} columns={3} />}>
        Done
      </native.Loading>,
    );
    expect(label(screen.getByRole("status"))).toBe("Loading plan");
    expect(screen.getAllByTestId("skeleton")).toHaveLength(6);
    rerender(<native.Loading loading fallback={<native.SkeletonGrid />} />);
    expect(screen.getAllByTestId("skeleton")).toHaveLength(4);
    rerender(<native.Loading loading fallback={<native.SkeletonLines lines={1} />} />);
    expect(css(screen.getByTestId("skeleton")).width).toBe("100%");
    rerender(<native.Loading loading={false}>Done</native.Loading>);
    expect(screen.queryByRole("status")).toBeNull();
  });
});

it("shows key figures and whether a change is good", () => {
  const { colors } = { colors: (render(<Colours />), seen!.colors) };
  render(
    <native.StatGrid>
      <native.StatTile label="Sales" value="12" unit="€" change={{ direction: "up", text: "more", good: true }} />
      <native.StatTile label="Faults" value={3} change={{ direction: "up", text: "worse", good: false }}>
        <Text>chart</Text>
      </native.StatTile>
      <native.StatTile label="Open" value={7} change={{ direction: "same", text: "as before" }} />
      <native.StatTile label="Plain" value={1} />
    </native.StatGrid>,
  );
  const colour = (name: string): string => css(screen.getByLabelText(name)).color;
  expect(screen.getByText("12")).toHaveTextContent("12 €");
  expect(colour("more")).toBe(rgb(colors.green));
  expect(colour("worse")).toBe(rgb(colors.red));
  expect(colour("as before")).toBe(rgb(colors.labelSecondary));
  expect(screen.getByText("chart")).toBeInTheDocument();
});

let seen: native.NativeUi | undefined;
const Colours = (): null => {
  seen = native.useNativeUi();
  return null;
};
const rgb = (hex: string): string => `rgb(${[1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)).join(", ")})`;

describe("Collapsible", () => {
  const card = (collapsed: boolean, onToggle = vi.fn()) => (
    <native.Collapsible title="Address" collapsed={collapsed} onToggle={onToggle}>
      <Text>Gate 3</Text>
    </native.Collapsible>
  );

  it("folds its content away and keeps the title", () => {
    const onToggle = vi.fn();
    const { rerender } = render(card(false, onToggle));
    const head = screen.getByRole("button", { name: "Address" });
    expect(head).toHaveAttribute("aria-expanded", "true");
    press(head);
    expect(onToggle).toHaveBeenCalledTimes(1);
    rerender(card(true));
    expect(screen.queryByText("Gate 3")).toBeNull();
    expect(head).toHaveAttribute("aria-expanded", "false");
  });

  it("jumps with reduced motion, and has a name for a title without text", () => {
    act(() => reduce(true));
    const timing = vi.spyOn(Animated, "timing");
    const { rerender } = render(card(true));
    expect(screen.queryByText("Gate 3")).toBeNull();
    expect(timing).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ duration: 0 }));
    rerender(
      <native.Collapsible title={<Text>own</Text>} collapsed onToggle={vi.fn()}>
        {null}
      </native.Collapsible>,
    );
    expect(label(screen.getByRole("button"))).toBe("Ein- oder ausklappen");
    rerender(
      <native.Collapsible title="x" toggleLabel="Fold it" collapsed onToggle={vi.fn()}>
        {null}
      </native.Collapsible>,
    );
    expect(label(screen.getByRole("button"))).toBe("Fold it");
  });
});

it("shows the last content of a Fold until it has closed", async () => {
  const animation = holdAnimations();
  const onClosed = vi.fn();
  const { rerender } = render(
    <native.Fold isOpen={false} onClosed={onClosed}>
      <Text>Note</Text>
    </native.Fold>,
  );
  expect(screen.queryByText("Note")).toBeNull();
  rerender(
    <native.Fold isOpen onClosed={onClosed}>
      <Text>Note</Text>
    </native.Fold>,
  );
  const frame = screen.getByTestId("fold-content").parentElement!;
  await wait(10);
  expect(css(frame).overflowY).toBe("hidden");
  animation.end();
  expect(css(frame).overflowY).not.toBe("hidden");
  rerender(
    <native.Fold isOpen={false} onClosed={onClosed}>
      {null}
    </native.Fold>,
  );
  expect(screen.getByText("Note")).toBeInTheDocument();
  animation.end();
  expect(screen.queryByText("Note")).toBeNull();
  expect(onClosed).toHaveBeenCalledTimes(1);
});

describe("Stepper", () => {
  function setup(props: Partial<Parameters<typeof native.Stepper>[0]> = {}) {
    const onChange = vi.fn();
    const part = (value: number) => <native.Stepper label="Amount" value={value} onChange={onChange} {...props} />;
    const view = render(part(5));
    onChange.mockImplementation((value: number) => view.rerender(part(value)));
    const [less, more] = screen.getAllByRole("button") as [HTMLElement, HTMLElement];
    return { onChange, less, more };
  }

  it("counts a press once, on letting go", async () => {
    const { onChange, less, more } = setup({ step: 0.1 });
    fireEvent.mouseDown(more, { button: 0, buttons: 1 });
    await wait(60);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.mouseUp(more);
    press(more);
    await wait(500);
    expect(onChange.mock.calls).toEqual([[5.1]]);
    press(less);
    expect(onChange).toHaveBeenLastCalledWith(5);
  });

  it("repeats while held, up to the limit", async () => {
    const { onChange, more } = setup({ max: 8 });
    fireEvent.mouseDown(more, { button: 0, buttons: 1 });
    await wait(3000);
    fireEvent.mouseUp(more);
    expect(onChange.mock.calls).toEqual([[6], [7], [8]]);
    expect(more).toHaveAttribute("aria-disabled", "true");
  });

  it("locks and shows its own text", () => {
    const { onChange, less } = setup({ disabled: true, min: 0, format: (value) => `${value} pcs`, decreaseLabel: "Fewer", increaseLabel: "Further" });
    press(less);
    expect(onChange).not.toHaveBeenCalled();
    expect(label(less)).toBe("Fewer");
    expect(screen.getByText("5 pcs")).toHaveAttribute("aria-valuetext", "5 pcs");
  });

  it("moves with the actions of a screen reader", () => {
    const onChange = vi.fn();
    const act = (props: object, actionName: string): void => {
      const tree = native.Stepper as unknown as (props: object) => unknown;
      const Probe = (): null => {
        const root = tree({ label: "Amount", value: 5, onChange, ...props }) as { props: { children: { props: Record<string, (event: object) => void> }[] } };
        root.props.children[1]!.props["onAccessibilityAction"]!({ nativeEvent: { actionName } });
        return null;
      };
      render(<Probe />);
    };
    act({}, "increment");
    act({}, "decrement");
    act({ disabled: true }, "increment");
    expect(onChange.mock.calls).toEqual([[6], [4]]);
  });
});

describe("NumberField", () => {
  function setup(props: Partial<Parameters<typeof native.NumberField>[0]> = {}) {
    const onChange = vi.fn();
    render(<native.NumberField label="Weight" value={null} onChange={onChange} {...props} />);
    const input = screen.getByRole("textbox");
    return { onChange, input, type: (value: string) => fireEvent.change(input, { target: { value } }) };
  }

  it("reads comma and dot and complains once it was left", () => {
    const { onChange, input, type } = setup({ min: 0, max: 100, unit: "kg" });
    expect(label(input)).toBe("Weight, kg");
    expect(input).toHaveAttribute("inputmode", "decimal");
    type("1,5");
    expect(onChange).toHaveBeenLastCalledWith(1.5);
    type("500");
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.focus(input);
    fireEvent.blur(input);
    expect(screen.getByRole("alert")).toHaveTextContent("Zwischen 0 und 100.");
  });

  it("asks for a required value and can be locked", () => {
    const { input } = setup({ required: true, disabled: true, id: "w" });
    expect(input).toHaveAttribute("id", "w");
    expect(input).toHaveAttribute("readonly");
    fireEvent.blur(input);
    expect(screen.getByRole("alert")).toHaveTextContent("Bitte ausfüllen.");
  });

  it("offers a keyboard with a minus where one may be needed", () => {
    expect(Platform.OS).toBe("web");
    expect(setup().input).toHaveAttribute("inputmode", "numeric");
  });
});

describe("selection", () => {
  it("ticks, unticks and shows some", () => {
    const onChange = vi.fn();
    const box = (props: object) => <native.SelectionCheckbox label="Pick Berlin" checked={false} onChange={onChange} {...props} />;
    const { rerender } = render(box({}));
    const target = screen.getByRole("checkbox", { name: "Pick Berlin" });
    press(target);
    expect(onChange).toHaveBeenLastCalledWith(true);
    rerender(box({ checked: true }));
    expect(target).toHaveAttribute("aria-checked", "true");
    press(target);
    expect(onChange).toHaveBeenLastCalledWith(false);
    rerender(box({ indeterminate: true }));
    expect(target).toHaveAttribute("aria-checked", "mixed");
    rerender(box({ disabled: true }));
    press(target);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("offers the actions once something is picked", () => {
    const onClear = vi.fn();
    const bar = (count: number, clearLabel?: string) => (
      <native.BulkBar count={count} onClear={onClear} clearLabel={clearLabel}>
        <native.Button>Export</native.Button>
      </native.BulkBar>
    );
    const { rerender } = render(bar(0));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(screen.queryByRole("button")).toBeNull();
    rerender(bar(2));
    expect(screen.getByRole("status")).toHaveTextContent("2 ausgewählt");
    press(screen.getByRole("button", { name: "Auswahl aufheben" }));
    expect(onClear).toHaveBeenCalledTimes(1);
    rerender(bar(2, "Clear"));
    expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
  });
});
