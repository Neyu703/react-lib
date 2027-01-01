// For the tests of an app that uses scss/pick: a component that is not named there renders unstyled without any error.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import * as sass from "sass";

import { matches, splitList, wordsOf } from "./selectors.mjs";

const scss = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../scss");

const quoted = (text) => [...text.matchAll(/"([^"]+)"/g)].map((match) => match[1]);

function sourcesOf(folder) {
  return readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file) && !/(^|[\\/])(__tests__|test)[\\/]|\.test\.|\.d\.ts$/.test(file))
    .map((file) => readFileSync(path.join(folder, file), "utf8"));
}

/** Names of the values (not types) a source file imports from the lib. */
function importedNames(source) {
  return [...source.matchAll(/\b(?:import|export)\s+(?!type\b)[^;'"]*?\{([^}]*)\}\s*from\s*["']@neyu703\/react-lib(?:\/(?!testing)[\w-]+)?["']/g)].flatMap((match) =>
    match[1]
      .split(",")
      .map((name) => name.trim())
      .filter((name) => name && !name.startsWith("type "))
      .map((name) => name.split(/\s+as\s+/)[0]),
  );
}

export function unstyledUses({ sources, style }) {
  const list = /react-lib\/scss\/pick["']\s+with\s*\(\s*\$components:\s*\(([^)]*)\)/.exec(readFileSync(style, "utf8"));
  if (!list) throw new Error(`${style} does not load react-lib/scss/pick with a list of components`);
  const map = new Map([...readFileSync(path.join(scss, "_pick-map.scss"), "utf8").matchAll(/"(\w+)": \(([^)]*)\)/g)].map((match) => [match[1], quoted(match[2])]));
  const loaded = new Set(["utilities", ...quoted(list[1]).flatMap((name) => map.get(name) ?? [])]);
  const files = sourcesOf(sources);
  const problems = [...new Set(files.flatMap(importedNames))]
    .filter((name) => (map.get(name) ?? []).some((partial) => !loaded.has(partial)))
    .sort()
    .map((name) => `"${name}" is imported but its styles are not loaded: add it to $components`);
  // Lib classes the app puts on its own elements
  const words = new Set(files.flatMap((source) => [...wordsOf(source)]));
  const core = quoted(readFileSync(path.join(scss, "styles-core.scss"), "utf8"));
  for (const partial of core.filter((name) => !loaded.has(name))) {
    const css = sass.compileString(`@use "${partial}";`, { loadPaths: [scss] }).css.replace(/\/\*[\s\S]*?\*\//g, "");
    const used = [...css.matchAll(/([^{};]+)\{/g)]
      .map((match) => match[1].trim())
      .filter((selector) => !selector.startsWith("@"))
      .flatMap(splitList)
      .find((selector) => /[.#]/.test(selector) && matches(selector, words));
    if (used) problems.push(`"${used}" of ${partial} matches the app's own markup: add the component it belongs to`);
  }
  return problems;
}
