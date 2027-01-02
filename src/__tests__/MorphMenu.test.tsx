import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { MorphMenu } from "../web/overlays/MorphMenu.js";

const onSelect = vi.fn<(id: string) => void>();
const ITEMS = [
  { id: "folder", label: "Ordner", icon: "F" },
  { id: "locked", label: "Import", disabled: true },
  { id: "delete", label: "Löschen", danger: true },
];

const button = (): HTMLElement => screen.getByRole("button", { name: /Erstellen/ });
const root = (): HTMLElement => button().closest<HTMLElement>(".morph-menu")!;
const surface = (): HTMLElement => root().querySelector<HTMLElement>(".morph-menu-surface")!;
const item = (name: RegExp): HTMLElement => screen.getByRole("menuitem", { name, hidden: true });
const show = (extra: { disabled?: boolean; icon?: string } = {}) =>
  render(
    <>
      <MorphMenu label="Erstellen" items={ITEMS} onSelect={onSelect} className="own" {...extra} />
      <p>daneben</p>
    </>,
  );
/** A menu of 200 by 150 with its button at this place of a 1024 by 768 window. */
const place = (left: number, top: number): void => {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(200);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(150);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left, right: left + 120, top, bottom: top + 44 } as DOMRect);
};

afterEach(() => {
  vi.restoreAllMocks();
  onSelect.mockReset();
});

describe("MorphMenu", () => {
  it("stretches into the menu and shrinks back on the second press", async () => {
    place(0, 0);
    show();
    expect(button()).toHaveAttribute("aria-expanded", "false");
    expect(surface().style.width).toBe("");
    await userEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "true");
    expect(root()).toHaveAttribute("data-open");
    expect(root()).not.toHaveAttribute("data-up");
    expect(root()).not.toHaveAttribute("data-end");
    expect(surface().style.height).toBe("calc(100% + 150px)");
    expect(item(/Ordner/)).toHaveFocus();
    await userEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "false");
    expect(surface().style.height).toBe("");
  });

  it("grows up and to the left where there is no room", async () => {
    place(900, 700);
    show();
    await userEvent.click(button());
    expect(root()).toHaveAttribute("data-up");
    expect(root()).toHaveAttribute("data-end");
  });

  it("opens and moves by keyboard, and Escape gives the focus back", async () => {
    show();
    button().focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(item(/Löschen/)).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    expect(item(/Ordner/)).toHaveFocus();
    await userEvent.keyboard("{End}a");
    expect(item(/Löschen/)).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(button()).toHaveFocus();
    expect(button()).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard("{ArrowDown}");
    expect(item(/Ordner/)).toHaveFocus();
    fireEvent.keyDown(button(), { key: "a" });
  });

  it("closes on Tab and on a press outside", async () => {
    show();
    await userEvent.click(button());
    await userEvent.tab();
    expect(button()).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button());
    await userEvent.click(screen.getByText("daneben"));
    expect(button()).toHaveAttribute("aria-expanded", "false");
  });

  it("reports the chosen entry once the button has the focus again", async () => {
    show({ icon: "★" });
    await userEvent.click(button());
    onSelect.mockImplementation(() => expect(button()).toHaveFocus());
    await userEvent.click(item(/Löschen/));
    expect(onSelect).toHaveBeenCalledExactlyOnceWith("delete");
    expect(button()).toHaveAttribute("aria-expanded", "false");
    expect(root().querySelector("[data-turns]")).toBeNull();
  });

  it("takes no extra class unless given one", () => {
    render(<MorphMenu label="Erstellen" items={ITEMS} onSelect={onSelect} />);
    expect(root().className).toBe("morph-menu");
  });

  it("stays shut while disabled", async () => {
    show({ disabled: true });
    expect(button()).toBeDisabled();
    await userEvent.click(button());
    expect(button()).toHaveAttribute("aria-expanded", "false");
  });
});
