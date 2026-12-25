import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { configureReactLib } from "../../../core/index.js";
import {
  PaletteSelect,
  ThemeToggle,
  themeModule,
  useSystemDark,
  useThemePaint,
} from "../../../modules/theme/index.js";

type Listener = () => void;

/** A matchMedia whose `matches` can be flipped; flipping notifies the listeners like the real one. */
const stubSystem = (initial: boolean) => {
  const listeners = new Set<Listener>();
  const state = { dark: initial };
  vi.spyOn(window, "matchMedia").mockImplementation(
    () =>
      ({
        get matches() {
          return state.dark;
        },
        addEventListener: (_: string, listener: Listener) => listeners.add(listener),
        removeEventListener: (_: string, listener: Listener) => listeners.delete(listener),
      }) as unknown as MediaQueryList,
  );
  return {
    flip: () => {
      state.dark = !state.dark;
      act(() => listeners.forEach((listener) => listener()));
    },
    listeners,
  };
};

const background = (): string => document.documentElement.style.getPropertyValue("--bg-grouped");

afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.removeAttribute("style");
});

describe("themeModule", () => {
  it("is a component-only module", () => {
    expect(Object.keys(themeModule.components)).toEqual(["ThemeToggle", "PaletteSelect"]);
  });
});

describe("useSystemDark and useThemePaint", () => {
  it("follows the system and repaints on change, unsubscribing on unmount", () => {
    const system = stubSystem(false);
    const dark = renderHook(() => useSystemDark());
    expect(dark.result.current).toBe(false);
    system.flip();
    expect(dark.result.current).toBe(true);
    dark.unmount();

    const paint = renderHook(() => useThemePaint("nord", "auto"));
    expect(background()).toBe("#2e3440");
    system.flip();
    expect(background()).toBe("#eceff4");
    paint.unmount();
    expect(system.listeners.size).toBe(0);
  });
});

describe("ThemeToggle", () => {
  it("shows the effective mode, an A for auto, and cycles with saveTheme", () => {
    stubSystem(true);
    const saveTheme = vi.fn();
    configureReactLib({ saveTheme });
    const onChange = vi.fn();
    const { rerender } = render(<ThemeToggle mode="auto" palette="nord" onChange={onChange} className="x" />);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("theme-toggle", "x");
    expect(button).toHaveTextContent("A");
    expect(button.title).toBe(
      "Auto (follows the operating system) – click to switch to Light",
    );
    fireEvent.click(button);
    expect(onChange).toHaveBeenCalledWith("light");
    expect(saveTheme).toHaveBeenCalledWith({ mode: "light", palette: "nord" });

    rerender(
      <ThemeToggle
        mode="dark"
        palette="nord"
        onChange={onChange}
        titles={{ auto: "a", light: "l", dark: "d" }}
        switchHint=" > "
      />,
    );
    expect(screen.getByRole("button")).not.toHaveTextContent("A");
    expect(screen.getByRole("button").title).toBe("d > a");
    expect(screen.getByRole("button").className).toBe("theme-toggle");
    rerender(<ThemeToggle mode="light" palette="nord" onChange={onChange} />);
    expect(screen.getByRole("button").querySelector("circle")).not.toBeNull();
  });

  it("works with the default handlers", () => {
    stubSystem(false);
    render(<ThemeToggle mode="light" palette="nord" onChange={() => undefined} />);
    fireEvent.click(screen.getByRole("button"));
  });
});

describe("PaletteSelect", () => {
  const setup = (props: Partial<Parameters<typeof PaletteSelect>[0]> = {}) => {
    const saveTheme = vi.fn();
    configureReactLib({ saveTheme });
    const onChange = vi.fn();
    const view = render(
      <PaletteSelect mode="light" palette="nord" onChange={onChange} {...props} />,
    );
    return { saveTheme, onChange, view };
  };
  const open = () => fireEvent.click(screen.getByRole("button"));
  const option = (id: string) =>
    document.querySelector<HTMLElement>(`[data-palette="${id}"]`) as HTMLElement;

  const button = () => screen.getByRole("button");
  const current = () => option("nord");
  const all = () => [...document.querySelectorAll<HTMLElement>("[data-palette]")];
  const active = () => document.activeElement as Element;

  it.each(["ArrowDown", "ArrowUp"])("opens with %s on the button, on the current palette", (key) => {
    stubSystem(false);
    setup();
    expect(fireEvent.keyDown(button(), { key })).toBe(false);
    expect(current()).toHaveFocus();
    // already open: the arrow leads back into the list
    act(() => button().focus());
    fireEvent.keyDown(button(), { key });
    expect(current()).toHaveFocus();
  });

  it("moves the focus into the list on a keyboard click, not on a mouse click", () => {
    stubSystem(false);
    setup();
    fireEvent.click(button(), { detail: 1 });
    expect(current()).not.toHaveFocus();
    fireEvent.click(button());
    fireEvent.click(button(), { detail: 0 });
    expect(current()).toHaveFocus();
  });

  it("falls back to the first palette when the current one is unknown", () => {
    stubSystem(false);
    setup({ palette: "gone" });
    fireEvent.keyDown(button(), { key: "ArrowDown" });
    expect(all()[0]).toHaveFocus();
  });

  it("moves with Home and End and picks with Space, then returns to the button", () => {
    stubSystem(false);
    const { onChange } = setup();
    fireEvent.keyDown(button(), { key: "ArrowDown" });
    fireEvent.keyDown(active(), { key: "End" });
    expect(all().at(-1)).toHaveFocus();
    fireEvent.keyDown(active(), { key: "Home" });
    expect(all()[0]).toHaveFocus();
    const first = all()[0]?.dataset.palette;
    expect(fireEvent.keyDown(active(), { key: " " })).toBe(false);
    expect(onChange).toHaveBeenCalledWith(first);
    expect(button()).toHaveFocus();
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it.each(["Tab", "Escape"])("closes on %s and leaves the focus on the button", (key) => {
    stubSystem(false);
    setup();
    fireEvent.keyDown(button(), { key: "ArrowDown" });
    fireEvent.keyDown(active(), { key: "x" });
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    // Tab goes on to the next control, Escape is used up
    expect(fireEvent.keyDown(active(), { key })).toBe(key === "Tab");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(button()).toHaveFocus();
    expect(fireEvent.keyDown(button(), { key: "Tab" })).toBe(true);
  });

  it("shows the palette name on the button and the list only when open", () => {
    stubSystem(false);
    setup();
    expect(screen.getByRole("button")).toHaveTextContent("Palette: Nord ▾");
    expect(screen.queryByRole("listbox")).toBeNull();
    open();
    expect(screen.getByRole("listbox")).toHaveAttribute("data-direction", "down");
    expect(screen.getAllByRole("option")).toHaveLength(17);
    expect(option("nord")).toHaveClass("current");
    open();
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("previews on hover and focus and discards the preview on leave and close", () => {
    stubSystem(false);
    setup();
    paintInitial();
    open();
    fireEvent.mouseOver(option("gruvbox"));
    expect(background()).toBe("#fbf1c7");
    fireEvent.mouseLeave(screen.getByRole("listbox"));
    expect(background()).toBe("#eceff4");
    fireEvent.focus(option("gruvbox"));
    expect(background()).toBe("#fbf1c7");
    fireEvent.mouseOver(screen.getByRole("listbox"));
    expect(background()).toBe("#fbf1c7");
    open();
    expect(background()).toBe("#eceff4");
  });

  it("applies a palette by click or Enter and saves it", () => {
    stubSystem(false);
    const { saveTheme, onChange } = setup();
    open();
    fireEvent.click(option("github"));
    expect(onChange).toHaveBeenCalledWith("github");
    expect(saveTheme).toHaveBeenCalledWith({ mode: "light", palette: "github" });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(background()).toBe("#f6f8fa");

    open();
    fireEvent.keyDown(option("one"), { key: "Enter" });
    expect(onChange).toHaveBeenLastCalledWith("one");
    open();
    fireEvent.click(screen.getByRole("listbox"));
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Enter" });
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("moves the focus with the arrow keys", () => {
    stubSystem(false);
    setup();
    open();
    option("nord").focus();
    fireEvent.keyDown(option("nord"), { key: "ArrowDown" });
    expect(option("solarized")).toHaveFocus();
    fireEvent.keyDown(option("solarized"), { key: "ArrowUp" });
    expect(option("nord")).toHaveFocus();
    const first = option("windows");
    fireEvent.keyDown(first, { key: "ArrowUp" });
    fireEvent.keyDown(first, { key: "a" });
    expect(first).not.toHaveFocus();
  });

  it("closes on Escape (focus back to the button) and on a click outside, but not inside", () => {
    stubSystem(false);
    setup();
    open();
    fireEvent.keyDown(document, { key: "Tab" });
    fireEvent.click(screen.getByRole("listbox"));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByRole("button")).toHaveFocus();
    open();
    fireEvent.click(document.body);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("notes palettes that exist in one mode only and takes names, direction and texts from the app", () => {
    stubSystem(false);
    setup({
      mode: "dark",
      palette: "dracula",
      direction: "up",
      names: { dracula: "Graf" },
      buttonLabel: "P: ",
      title: "t",
      listLabel: "l",
    });
    open();
    expect(screen.getByRole("button", { name: /Graf/ })).toHaveTextContent("P: Graf ▾");
    expect(screen.getByRole("listbox", { name: "l" })).toHaveAttribute("data-direction", "up");
    expect(screen.queryByText("(light only)")).toBeNull();
    expect(option("windows")).not.toHaveTextContent("only");
  });

  it("shows the default note in light mode and an own note text", () => {
    const system = stubSystem(false);
    const { view } = setup({ palette: "dracula" });
    open();
    expect(option("dracula")).toHaveTextContent("Dracula (dark only)");
    view.unmount();
    setup({ palette: "dracula", onlyNote: (missing) => `nur ${missing}` });
    open();
    expect(option("dracula")).toHaveTextContent("nur light");
    system.flip();
    expect(option("dracula")).toHaveTextContent("Dracula");
  });

  it("names the missing mode in the default note for a light-only palette", () => {
    stubSystem(true);
    const colors = Array<string>(14).fill("#123456");
    setup({
      mode: "dark",
      palette: "own",
      palettes: [
        { id: "base", name: "Base", light: colors, dark: colors },
        { id: "own", name: "Own", light: colors, dark: null },
      ],
    });
    open();
    expect(option("own")).toHaveTextContent("Own (light only)");
  });

  it("uses the default handler when the app configured none", () => {
    stubSystem(false);
    render(<PaletteSelect mode="light" palette="nord" onChange={() => undefined} />);
    open();
    fireEvent.click(option("one"));
  });
});

function paintInitial(): void {
  document.documentElement.style.setProperty("--bg-grouped", "#eceff4");
}
