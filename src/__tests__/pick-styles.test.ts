// @vitest-environment node
import { readFileSync } from "node:fs";

import * as sass from "sass";
import { describe, expect, it } from "vitest";

// @ts-expect-error plain script without types
import { corePartials, matches, pickMapScss, wordsOf } from "../../scripts/pick-map.mjs";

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
