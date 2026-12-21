import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createI18n } from "../i18n/createI18n.js";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher.js";

type Language = "en" | "de";
const names = { en: "English", de: "Deutsch" };

function setup() {
  return createI18n<Language>({
    resources: { en: { translation: { hello: "Hello" } }, de: { translation: { hello: "Hallo" } } },
    defaultLanguage: "en",
    supportedLanguages: ["en", "de"],
    storageKey: "test.language",
    storage: () => undefined,
    preferred: () => [],
  });
}

afterEach(() => {
  document.documentElement.lang = "";
});

describe("LanguageSwitcher", () => {
  it("marks the current language and switches it", async () => {
    const controller = setup();
    await controller.init();
    render(<LanguageSwitcher controller={controller} label="Language" names={names} />);
    expect(screen.getByRole("button", { name: /EN/ })).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(screen.getByRole("button", { name: /DE/ }));

    expect(controller.i18n.language).toBe("de");
    expect(document.documentElement.lang).toBe("de");
    expect(screen.getByRole("button", { name: /DE/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("ignores a pick the controller does not accept", async () => {
    const controller = setup();
    await controller.init();
    const setLanguage = vi.fn();
    const rejecting = { ...controller, isLanguage: (value: unknown): value is Language => value === "never", setLanguage };
    render(<LanguageSwitcher controller={rejecting} label="Language" names={names} />);
    await act(async () => {
      await userEvent.click(screen.getByRole("button", { name: /DE/ }));
    });
    expect(setLanguage).not.toHaveBeenCalled();
  });
});
