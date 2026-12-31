import { fireEvent, render, screen } from "@testing-library/react";
import { Linking, Text, TextInput } from "react-native";
import { afterEach, describe, expect, it, vi } from "vitest";

import * as native from "../../native/index.js";
import { nativeColors, PALETTES } from "../../native/palettes.js";
import type { Palette } from "../../shared/palettes.js";
import { press } from "./helpers.js";

const start = {
  colors: nativeColors(PALETTES[1]!, "dark"),
  texts: { close: "Schließen", clearSearch: "Suche leeren", undo: "Rückgängig" },
};
const css = (element: Element): CSSStyleDeclaration => getComputedStyle(element);
const rgb = (hex: string): string => `rgb(${[1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)).join(", ")})`;

afterEach(() => {
  native.configureNativeUi(start);
  vi.restoreAllMocks();
});

describe("look of the app", () => {
  it("starts with the palette Blue in dark", () => {
    let seen: native.NativeUi | undefined;
    const Probe = (): null => {
      seen = native.useNativeUi();
      return null;
    };
    render(<Probe />);
    expect(seen!.colors).toEqual(start.colors);
  });

  it("repaints what is on screen and builds styles once per colour object", () => {
    const make = vi.fn((colors: native.NativeColors) => ({ color: colors.tint }));
    const useStyles = native.nativeStyles(make);
    const Probe = () => <Text>{useStyles().color}</Text>;
    const { container, unmount } = render(
      <>
        <Probe />
        <Probe />
      </>,
    );
    const light = nativeColors(PALETTES[1]!, "light", { tint: "#123456" });
    fireEvent(window, new Event("noop"));
    expect(make).toHaveBeenCalledTimes(1);
    native.configureNativeUi({ colors: light });
    return vi.waitFor(() => {
      expect(container).toHaveTextContent("#123456#123456");
      expect(make).toHaveBeenCalledTimes(2);
      unmount();
    });
  });

  it("takes the words of its parts from the app, unless a part names its own", () => {
    const nothing = (): void => undefined;
    native.configureNativeUi({ texts: { close: "Close", clearSearch: "Clear", undo: "Undo" } });
    render(
      <>
        <native.Sheet open onClose={nothing} title="Report" />
        <native.Notice tone="info" onDismiss={nothing}>
          Saved
        </native.Notice>
        <native.Notice tone="info" onDismiss={nothing} dismissLabel="Hide">
          Sent
        </native.Notice>
        <native.SearchField id="q" label="Search" value="x" onChange={nothing} />
        <native.UndoBar onUndo={nothing}>Removed</native.UndoBar>
      </>,
    );
    const names = screen.getAllByRole("button", { hidden: true }).map((button) => button.getAttribute("aria-label"));
    expect(names.sort()).toEqual(["Close", "Close", "Hide", "Search: Clear", "Undo"]);
  });

  it("falls back to the other mode of a palette", () => {
    const dracula = PALETTES.find(({ id }) => id === "dracula")!;
    expect(nativeColors(dracula, "light").tint).toBe("#bd93f9");
    const onlyLight: Palette = { id: "x", name: "x", light: PALETTES[0]!.light, dark: null };
    expect(nativeColors(onlyLight, "dark").tint).toBe("#0067c0");
    expect(nativeColors({ ...onlyLight, light: null }, "dark").tint).toBeUndefined();
  });

  it("draws icons with the app's component, elements as they are, and characters without one", () => {
    const { rerender } = render(<native.IconButton icon="close" label="a" />);
    expect(screen.getByText("×")).toHaveAttribute("aria-hidden", "true");
    rerender(<native.IconButton icon="own-name" label="a" />);
    expect(screen.getByText("•")).toBeInTheDocument();
    rerender(<native.IconButton icon={<Text>own</Text>} label="a" />);
    expect(screen.getByText("own")).toBeInTheDocument();
  });
});

describe("Button", () => {
  it("presses, and is named by its text or the given name", () => {
    const onClick = vi.fn();
    render(
      <>
        <native.Button onClick={onClick}>Save</native.Button>
        <native.Button aria-label="Save the file">Save</native.Button>
        <native.Button>
          <Text>Nested</Text>
        </native.Button>
      </>,
    );
    press(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledExactlyOnceWith();
    press(screen.getByRole("button", { name: "Save the file" }));
    expect(screen.getByRole("button", { name: "Nested" })).toBeInTheDocument();
  });

  it("paints each variant", () => {
    const { colors } = start;
    const variants = ["primary", "secondary", "danger", "danger-outline", "plain"] as const;
    render(
      <>
        {variants.map((variant) => (
          <native.Button key={variant} variant={variant}>
            {variant}
          </native.Button>
        ))}
      </>,
    );
    const text = (name: string): string => css(screen.getByText(name)).color;
    const ground = (name: string): string => css(screen.getByRole("button", { name })).backgroundColor;
    expect(ground("primary")).toBe(rgb(colors.tint));
    expect(ground("secondary")).toBe(rgb(colors.tintSoft));
    expect(ground("danger")).toBe(rgb(colors.red));
    expect(text("primary")).toBe(rgb(colors.onTint));
    expect(text("danger")).toBe(rgb(colors.onTint));
    expect(text("danger-outline")).toBe(rgb(colors.red));
    expect(text("plain")).toBe(rgb(colors.tintLabel));
    expect(css(screen.getByRole("button", { name: "plain" })).paddingLeft).toBe("8px");
  });

  it("locks while disabled or loading, and shows a spinner instead of the icon", () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <native.Button onClick={onClick} disabled icon="search" scale={1.5} variant="plain">
        Go
      </native.Button>,
    );
    const button = screen.getByRole("button", { name: "Go" });
    press(button);
    expect(css(button).opacity).toBe("0.5");
    expect(css(button).minHeight).toBe("66px");
    expect(css(button).paddingLeft).toBe("24px");
    expect(screen.getByText("⌕")).toBeInTheDocument();
    rerender(
      <native.Button onClick={onClick} loading icon="search" variant="primary">
        Go
      </native.Button>,
    );
    press(button);
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(screen.queryByText("⌕")).toBeNull();
    expect(css(button).opacity).toBe("0.5");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("locks a primary button by its colour where the app has one", () => {
    native.configureNativeUi({ colors: { ...start.colors, tintDisabled: "#111111" } });
    render(
      <native.Button variant="primary" disabled>
        Go
      </native.Button>,
    );
    expect(css(screen.getByRole("button")).backgroundColor).toBe("rgb(17, 17, 17)");
    expect(css(screen.getByRole("button")).opacity).not.toBe("0.5");
  });
});

it("gives way to a press and dims on hover", () => {
  const states = native.withFeedback({ width: 1 });
  const flat = (state: object): object => Object.assign({}, ...(states(state as never) as object[]).filter(Boolean));
  expect(flat({ pressed: true })).toMatchObject({ width: 1, opacity: 0.8 });
  expect(flat({ pressed: false, hovered: true })).toMatchObject({ opacity: 0.85 });
  expect(flat({ pressed: false })).not.toHaveProperty("opacity");
  const tint = native.withTint({ width: 1 }, { height: 2 });
  expect(tint({ pressed: true } as never)).toEqual([{ width: 1 }, { height: 2 }]);
  expect(tint({ pressed: false, hovered: true } as never)).toEqual([{ width: 1 }, { height: 2 }]);
  expect(tint({ pressed: false } as never)).toEqual([{ width: 1 }, false]);
});

it("has icon buttons that press, toggle, lock and take a colour", () => {
  const onClick = vi.fn();
  render(
    <>
      <native.IconButton icon="close" label="Close" onClick={onClick} color="#010203" />
      <native.IconButton icon="search" label="Find" aria-pressed />
      <native.IconButton icon="check" label="Off" disabled tinted />
      <native.IconButton icon="info" label="Nothing" />
    </>,
  );
  press(screen.getByRole("button", { name: "Close" }));
  press(screen.getByRole("button", { name: "Nothing" }));
  expect(onClick).toHaveBeenCalledExactlyOnceWith();
  expect(css(screen.getByText("×")).color).toBe("rgb(1, 2, 3)");
  expect(screen.getByRole("button", { name: "Find" })).toHaveAttribute("aria-selected", "true");
  expect(css(screen.getByRole("button", { name: "Off" })).opacity).toBe("0.5");
});

it("takes a chip away on a press", () => {
  const onRemove = vi.fn();
  render(
    <native.Chip onRemove={onRemove} removeLabel="Remove Audio">
      Audio
    </native.Chip>,
  );
  press(screen.getByRole("button", { name: "Remove Audio" }));
  expect(onRemove).toHaveBeenCalledExactlyOnceWith();
});

describe("fields", () => {
  it("shows one focus ring around the field and what stands in it", () => {
    const { container } = render(<native.Field>{(input) => <TextInput {...input} aria-label="Address" />}</native.Field>);
    const frame = container.firstElementChild!;
    const before = css(frame).borderTopColor;
    fireEvent.focus(screen.getByRole("textbox"));
    expect(css(frame).borderTopColor).toBe(rgb(start.colors.tintLabel));
    fireEvent.blur(screen.getByRole("textbox"));
    expect(css(frame).borderTopColor).toBe(before);
  });

  it("searches and clears", () => {
    const onChange = vi.fn();
    const { rerender } = render(<native.SearchField id="s" label="Search" value="" onChange={onChange} />);
    const input = screen.getByLabelText("Search");
    expect(input).toHaveAttribute("placeholder", "Search");
    expect(input).toHaveAttribute("id", "s");
    fireEvent.change(input, { target: { value: "a" } });
    expect(onChange).toHaveBeenLastCalledWith("a");
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<native.SearchField id="s" label="Search" placeholder="City" value="a" onChange={onChange} />);
    press(screen.getByRole("button", { name: "Search: Suche leeren" }));
    expect(onChange).toHaveBeenLastCalledWith("");
    rerender(<native.SearchField id="s" label="Search" clearLabel="Clear" value="a" onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
  });
});

it("fills an empty list with title, text and next step", () => {
  const { rerender, container } = render(
    <native.EmptyState title="Nothing yet" icon="search" action={<native.Button>Add</native.Button>}>
      Paste a link
    </native.EmptyState>,
  );
  expect(screen.getByRole("heading", { name: "Nothing yet", level: 3 })).toBeInTheDocument();
  expect(screen.getByText("Paste a link")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
  rerender(
    <native.EmptyState title="Nothing yet" level={2}>
      <Text>Own</Text>
    </native.EmptyState>,
  );
  expect(container.firstElementChild!.children).toHaveLength(2);
});

it("tells tones apart and offers action and dismissal", () => {
  const onClick = vi.fn();
  const onDismiss = vi.fn();
  render(
    <>
      <native.Notice tone="ok">Saved</native.Notice>
      <native.Notice tone="error" action={{ label: "Retry", onClick }} onDismiss={onDismiss}>
        Failed
      </native.Notice>
    </>,
  );
  expect(screen.getByRole("alert")).toHaveTextContent("Failed");
  expect(css(screen.getByText("✓")).color).toBe(rgb(start.colors.green));
  press(screen.getByRole("button", { name: "Retry" }));
  press(screen.getByRole("button", { name: "Schließen" }));
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(onDismiss).toHaveBeenCalledTimes(1);
});

it("opens an external link", () => {
  const open = vi.spyOn(Linking, "openURL").mockResolvedValue(undefined);
  render(<native.ExternalLink href="https://example.com/">Help</native.ExternalLink>);
  press(screen.getByRole("link", { name: "Help" }));
  expect(open).toHaveBeenCalledWith("https://example.com/");
});

it("brings back what was removed", () => {
  const onUndo = vi.fn();
  render(<native.UndoBar onUndo={onUndo}>2 removed</native.UndoBar>);
  expect(screen.getByText("2 removed")).toBeInTheDocument();
  press(screen.getByRole("button", { name: "Rückgängig" }));
  expect(onUndo).toHaveBeenCalledTimes(1);
});

it("runs the actions of a bar and locks one or all", () => {
  const onClick = vi.fn();
  const actions = [
    { id: "a", icon: "search", label: "Load", onClick },
    { id: "b", icon: "close", label: "Pin", onClick, disabled: true },
  ];
  const { rerender } = render(<native.ActionBar label="Selection" actions={actions} />);
  expect(screen.getByRole("toolbar", { name: "Selection" })).toBeInTheDocument();
  press(screen.getByRole("button", { name: "Pin" }));
  press(screen.getByRole("button", { name: "Load" }));
  expect(onClick).toHaveBeenCalledExactlyOnceWith();
  rerender(<native.ActionBar label="Selection" actions={actions} disabled />);
  press(screen.getByRole("button", { name: "Load" }));
  expect(onClick).toHaveBeenCalledTimes(1);
});

describe("list", () => {
  it("puts lines between the rows of a group", () => {
    const { container } = render(
      <>
        <native.ListGroup title="Look" footer="Only here">
          <native.ListRow label="a" />
          {null}
          <native.ListRow label="b" />
        </native.ListGroup>
        <native.ListGroup>
          <native.ListRow label="c" />
        </native.ListGroup>
      </>,
    );
    expect(screen.getByRole("heading", { name: "Look" })).toBeInTheDocument();
    expect(screen.getByText("Only here")).toBeInTheDocument();
    const [first, second] = [...container.children];
    expect([...first!.children[1]!.children].map((row) => row.children.length)).toEqual([1, 2]);
    expect(second!.children).toHaveLength(1);
  });

  it("tells pages, choices, actions and plain values apart", () => {
    const onClick = vi.fn();
    render(
      <>
        <native.ListRow label="Theme" value="Nord" trailing="page" onClick={onClick} current icon="search" iconColor="#ff0000" />
        <native.ListRow label="Newest" trailing="chosen" onClick={onClick} />
        <native.ListRow label="Oldest" trailing="unchosen" onClick={onClick} />
        <native.ListRow label="Reset" onClick={onClick} disabled />
        <native.ListRow label="Version" value="1.0" />
      </>,
    );
    const page = screen.getByRole("button", { name: "Theme, Nord" });
    expect(page).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("radio", { name: "Newest" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Oldest" })).toHaveAttribute("aria-checked", "false");
    press(screen.getByRole("button", { name: "Reset" }));
    expect(onClick).not.toHaveBeenCalled();
    press(page);
    expect(onClick).toHaveBeenCalledExactlyOnceWith();
    expect(screen.getByText("Version").closest("[role]")).toBeNull();
  });

  it("switches by a press anywhere on the row", () => {
    const onChange = vi.fn();
    render(
      <>
        <native.SwitchRow label="Save" checked onChange={onChange} icon="check" iconColor="#00ff00" />
        <native.SwitchRow label="Locked" checked={false} onChange={onChange} disabled />
      </>,
    );
    press(screen.getByRole("switch", { name: "Locked" }));
    press(screen.getByRole("switch", { name: "Save" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(false);
  });
});

it("switches with the text beside it", () => {
  const onChange = vi.fn();
  render(
    <>
      <native.Switch checked={false} onChange={onChange}>
        Notify
      </native.Switch>
      <native.Switch checked onChange={onChange} disabled>
        Locked
      </native.Switch>
    </>,
  );
  press(screen.getByRole("switch", { name: "Notify" }));
  press(screen.getByRole("switch", { name: "Locked" }));
  expect(onChange).toHaveBeenCalledExactlyOnceWith(true);
});
