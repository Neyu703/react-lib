// @vitest-environment node
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import * as sass from "sass";
import { describe, expect, it } from "vitest";

import { unstyledUses } from "../../scripts/check-pick.mjs";

// @ts-expect-error plain script without types
import { corePartials, pickMapScss } from "../../scripts/pick-map.mjs";
// @ts-expect-error plain script without types
import { matches, wordsOf } from "../../scripts/selectors.mjs";

const compile = (components: string): string =>
  sass.compileString(`@use "pick" with ($components: (${components}));`, { loadPaths: ["scss"] }).css;

describe("scss/pick", () => {
  it("has a committed map that fits the components (else run: node scripts/pick-map.mjs)", { timeout: 120_000 }, () => {
    expect(readFileSync("scss/_pick-map.scss", "utf8")).toBe((pickMapScss as () => string)());
  });

  it("lists the partials in the cascade order of styles-core", () => {
    const listed = [...readFileSync("scss/pick.scss", "utf8").matchAll(/^ {2}"([^"]+)",$/gm)].map((match) => match[1]);
    expect(listed).toEqual((corePartials as () => string[])());
  });

  it("ships only what the named components need", () => {
    const css = compile('"Select",');
    expect(css).toContain(".select");
    expect(css).not.toContain(".segmented");
    expect(css).not.toContain(".button");
  });

  it("keeps the order of styles-core however the components are named", () => {
    expect(compile('"Select", "Button"')).toBe(compile('"Button", "Select"'));
  });

  it("ships nothing for the store wiring", () => {
    expect(compile('"reactLibReducer",')).toBe(compile('"useShortcut",'));
  });

  it("rejects a name that is no export", () => {
    expect(() => compile('"Buton",')).toThrow("react-lib has no export Buton");
  });

  it("matches a rule only when the markup has everything it requires", () => {
    const words = (wordsOf as (source: string) => Set<string>)('jsx("dialog", { type: "button", className: "card open" }); el.dataset.dimMode = "x";');
    const check = matches as (selector: string, words: Set<string>) => boolean;
    expect(words.has("data-dim-mode")).toBe(true);
    expect(words.has("button")).toBe(false);
    expect(check(".card.open:not(.closed)", words)).toBe(true);
    expect(check(":where(.gone, .card)", words)).toBe(true);
    expect(check(".card .gone", words)).toBe(false);
    expect(check(':root[data-off] .card', words)).toBe(true);
    expect(check(":root[data-off]", words)).toBe(false);
    expect(check("dialog::backdrop", words)).toBe(true);
    expect(check("label", words)).toBe(false);
  });
});

describe("unstyledUses", () => {
  const app = (components: string, files: Record<string, string>): string[] => {
    const root = mkdtempSync(path.join(tmpdir(), "pick-"));
    mkdirSync(path.join(root, "src/__tests__"), { recursive: true });
    for (const [name, content] of Object.entries(files)) writeFileSync(path.join(root, "src", name), content);
    const style = path.join(root, "style.scss");
    writeFileSync(style, `@use "@neyu703/react-lib/scss/pick" with ($components: (${components}));`);
    return unstyledUses({ sources: path.join(root, "src"), style });
  };
  const imports = 'import { Select, type IconName, useShortcut as keys } from "@neyu703/react-lib";\n';

  it("is part of the published package", () => {
    const { files } = JSON.parse(readFileSync("package.json", "utf8")) as { files: string[] };
    expect(files).toEqual(expect.arrayContaining(["scripts/check-pick.mjs", "scripts/check-pick.d.mts", "scripts/selectors.mjs"]));
  });

  it("is empty when every styled import is named", () => {
    expect(app('"Select",', { "App.tsx": imports })).toEqual([]);
  });

  it("names the component that is missing, but not one a test or a type import mentions", () => {
    const problems = app('"Select",', {
      "App.tsx": `${imports}import {\n  Switch,\n} from "@neyu703/react-lib";\nimport type { Tabs } from "@neyu703/react-lib";\n`,
      "__tests__/App.test.tsx": 'import { Sidebar } from "@neyu703/react-lib";\n',
    });
    expect(problems).toEqual(['"Switch" is imported but its styles are not loaded: add it to $components']);
  });

  it("finds a lib class on the app's own element", () => {
    const problems = app('"Select",', { "App.tsx": 'export const spinner = <span className="spinner" />;\n' });
    expect(problems).toEqual([expect.stringContaining('".spinner" of display/spinner')]);
  });

  it("fails loudly when the style file has no pick list", () => {
    const root = mkdtempSync(path.join(tmpdir(), "pick-"));
    writeFileSync(path.join(root, "style.scss"), "");
    expect(() => unstyledUses({ sources: root, style: path.join(root, "style.scss") })).toThrow("does not load");
  });
});
