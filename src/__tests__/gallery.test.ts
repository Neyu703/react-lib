import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { CATALOG, type Module } from "../../demo/gallery/catalog.js";
import { platformsOf } from "../../demo/gallery/platforms.js";
import * as backgrounds from "../backgrounds/index.js";
import * as fx from "../fx/index.js";
import * as i18n from "../i18n/index.js";
import * as main from "../index.js";
import * as native from "../native/index.js";
import * as nativePalettes from "../native/palettes.js";
import * as messages from "../messages/index.js";
import * as testing from "../testing/index.js";

const ENTRY_POINTS: Record<Module, object> = {
  "": main,
  "/native": native,
  "/native/palettes": nativePalettes,
  "/messages": messages,
  "/backgrounds": backgrounds,
  "/i18n": i18n,
  "/testing": testing,
};

// The effects are listed by the gallery from their own indexes and documented in docs/fx.
// What exists on both platforms has one card, which the main entry point holds.
const exportsOf = (module: object): string[] =>
  Object.keys(module)
    .filter((name) => !(name in fx) && !((module === native || module === nativePalettes) && name in main))
    .sort();

const entries = CATALOG.flatMap((category) => category.entries);

describe("gallery and README stay complete", () => {
  it.each(Object.entries(ENTRY_POINTS))("lists every export of react-lib%s once", (module, exports) => {
    const listed = entries.filter((entry) => entry.module === module).flatMap((entry) => entry.names);
    expect(listed.sort()).toEqual(exportsOf(exports));
  });

  it("names every export in the README", () => {
    const readme = readFileSync(join(__dirname, "../../README.md"), "utf8");
    const missing = Object.values(ENTRY_POINTS)
      .flatMap(exportsOf)
      .filter((name) => !new RegExp(`\\b${name}\\b`).test(readme));
    expect(missing).toEqual([]);
  });

  it("lists in the README what works on both platforms", () => {
    const readme = readFileSync(join(__dirname, "../../README.md"), "utf8");
    const line = /^\| \*\*React und React Native\*\* \| (.*) \|$/m.exec(readme)?.[1] ?? "";
    const listed = [...line.matchAll(/`(\w+)`/g)].map((match) => match[1]);
    expect(listed.sort()).toEqual(Object.keys(native).filter((name) => name in main).sort());
    const both = entries.filter((entry) => platformsOf(entry.names, entry.module) === "both").flatMap((entry) => entry.names);
    expect(both.filter((name) => !(name in native))).toEqual([]);
  });

  it("installs the current version in every README example", () => {
    const root = join(__dirname, "../..");
    const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { version: string };
    const named = readFileSync(join(root, "README.md"), "utf8").match(/\bv\d+\.\d+\.\d+\b/g);
    expect([...new Set(named)]).toEqual([`v${version}`]);
  });

  it("has a unique id per card", () => {
    expect(new Set(entries.map((entry) => entry.id)).size).toBe(entries.length);
  });
});
