import { afterEach, describe, expect, it, vi } from "vitest";
import {
  effectiveMode,
  findPalette,
  nextMode,
  paintPalette,
  paletteColors,
  PALETTES,
  PALETTE_TOKENS,
} from "../../../modules/theme/index.js";

const systemDark = (dark: boolean): void => {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) => ({ matches: dark, media: query }) as MediaQueryList,
  );
};

afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.removeAttribute("style");
});

describe("palettes", () => {
  it("gives every palette one colour per token", () => {
    for (const palette of PALETTES) {
      for (const colors of [palette.light, palette.dark]) {
        if (colors) expect(colors).toHaveLength(PALETTE_TOKENS.length);
      }
    }
    expect(PALETTES[0]?.id).toBe("windows");
  });

  it("finds a palette and falls back to the first for an unknown id", () => {
    expect(findPalette("nord").name).toBe("Nord");
    expect(findPalette("nope").id).toBe("windows");
    expect(findPalette("x", [{ id: "own", name: "Own", light: null, dark: null }]).id).toBe("own");
  });

  it("falls back to the first palette for a missing mode", () => {
    const dracula = findPalette("dracula");
    expect(paletteColors(dracula, "dark")).toBe(dracula.dark);
    expect(paletteColors(dracula, "light")).toBe(PALETTES[0]?.light);
  });
});

describe("modes", () => {
  it("cycles auto, light, dark", () => {
    expect([nextMode("auto"), nextMode("light"), nextMode("dark")]).toEqual(["light", "dark", "auto"]);
  });

  it("resolves auto with the operating system", () => {
    systemDark(true);
    expect(effectiveMode("auto")).toBe("dark");
    systemDark(false);
    expect(effectiveMode("auto")).toBe("light");
    expect(effectiveMode("dark")).toBe("dark");
  });
});

describe("paintPalette", () => {
  it("paints the lib tokens and the colour scheme of the resolved mode", () => {
    systemDark(false);
    paintPalette("nord", "dark");
    const style = document.documentElement.style;
    expect(style.getPropertyValue("--bg-grouped")).toBe("#2e3440");
    expect(style.getPropertyValue("--red-soft")).toBe(findPalette("nord").dark?.[13]);
    expect(style.colorScheme).toBe("dark");
    paintPalette("nord", "auto");
    expect(style.getPropertyValue("--bg-grouped")).toBe("#eceff4");
    expect(style.colorScheme).toBe("light");
  });

  it("paints from an own palette list", () => {
    const colors = PALETTE_TOKENS.map((_, index) => `#00000${index % 10}`);
    paintPalette("own", "light", [{ id: "own", name: "Own", light: colors, dark: colors }]);
    expect(document.documentElement.style.getPropertyValue("--tint")).toBe(colors[5]);
  });
});
