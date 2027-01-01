// Writes scss/_pick-map.scss: for every export of the lib the style partials of styles-core its markup needs.
// Run `node scripts/pick-map.mjs` after changing components or styles; pick-styles.test.ts fails otherwise.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildSync } from "esbuild";
import * as sass from "sass";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const inRoot = (file) => path.join(root, file);
const ENTRIES = ["src/index.ts", "src/i18n/index.ts", "src/messages/index.ts"].map(inRoot);

/** Partials of styles-core in cascade order. */
export function corePartials() {
  return [...readFileSync(inRoot("scss/styles-core.scss"), "utf8").matchAll(/@use "([^"]+)"/g)].map((match) => match[1]);
}

function compilePartial(partial) {
  return sass.compileString(`@use "${partial}";`, { loadPaths: [inRoot("scss")] }).css;
}

/** Style rules as selector lists with the `@keyframes` they define and animate with. */
function analyse(css) {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/@(charset|import)[^;]*;/g, "");
  const keyframes = new Set([...bare.matchAll(/@keyframes\s+([\w-]+)/g)].map((match) => match[1]));
  const animations = new Set([...bare.matchAll(/animation(?:-name)?:([^;}]+)/g)].flatMap((match) => match[1].match(/[a-z][\w-]*/g) ?? []));
  const selectors = [...bare.matchAll(/([^{};]+)\{/g)]
    .map((match) => match[1].trim())
    .filter((text) => !text.startsWith("@") && !/^(from|to|[\d.]+%)/.test(text));
  return { keyframes, animations, selectors };
}

/** Splits at commas that are not inside brackets. */
function splitList(selector) {
  const parts = [""];
  let depth = 0;
  for (const char of selector) {
    if (char === "(" || char === "[") depth += 1;
    if (char === ")" || char === "]") depth -= 1;
    if (char === "," && depth === 0) parts.push("");
    else parts[parts.length - 1] += char;
  }
  return parts.map((part) => part.trim());
}

/** Whether a selector can match markup built from these words: every class, id and data attribute it requires occurs in them. */
export function matches(selector, words) {
  let text = selector;
  // :not() requires nothing; of :where() and :is() one alternative is enough
  for (;;) {
    const group = /:(not|where|is|has)\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)/.exec(text);
    if (!group) break;
    const [whole, kind, inner] = group;
    const before = text.slice(0, group.index);
    const after = text.slice(group.index + whole.length);
    if (kind === "not") text = before + after;
    else return splitList(inner).some((alternative) => matches(`${before} ${alternative} ${after}`, words));
  }
  // Attributes of <html> are set for the whole page, so they only count when a rule requires nothing else
  const local = text.replace(/(:root|html)(\[[^\]]*\])+/g, "");
  if (/[.#]/.test(local)) text = local;
  const names = [
    ...[...text.replace(/\[[^\]]*\]/g, "").matchAll(/[.#]([a-zA-Z][\w-]*)/g)].map((match) => match[1]),
    ...[...text.matchAll(/\[(data-[\w-]+)/g)].map((match) => match[1]),
  ];
  // Rules without a class or id style a bare element; of those only <dialog> belongs to one component
  if (names.length === 0) return /\bdialog\b/.test(text) && words.has("<dialog>");
  return names.every((name) => words.has(name));
}

/** Class names, ids and data attributes a source file can put into the DOM. */
export function wordsOf(source) {
  const words = new Set();
  const code = source.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "").replace(/\b(type|role)(=\{?|:\s*)["'][\w-]+["']/g, "");
  for (const [, a, b, c] of code.matchAll(/'([^'\n]*)'|"([^"\n]*)"|`([^`]*)`/g)) {
    for (const word of (a ?? b ?? c).split(/[^\w-]+/)) words.add(word);
  }
  if (/\bjsxs?\("dialog"/.test(code)) words.add("<dialog>");
  for (const [, name] of code.matchAll(/\b(data-[\w-]+)/g)) words.add(name);
  for (const [, name] of code.matchAll(/\bdataset\.(\w+)/g)) words.add(`data-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`);
  return words;
}

/** Adds what template strings build, such as `button-${variant}`: every styled name with such a prefix. */
function expand(words, styled) {
  const prefixes = [...words].filter((word) => word.length > 2 && word.endsWith("-"));
  return new Set([...words, ...styled.filter((name) => prefixes.some((prefix) => name.startsWith(prefix)))]);
}

/** Map from export name to its code, tree-shaken so that only what this one export reaches is left. */
function exportCode() {
  const options = { bundle: true, format: "esm", packages: "external", jsx: "automatic", write: false, logLevel: "silent", legalComments: "none" };
  const code = new Map();
  for (const entry of ENTRIES) {
    const { metafile } = buildSync({ ...options, entryPoints: [entry], metafile: true, outdir: inRoot("unused") });
    for (const name of Object.values(metafile.outputs).flatMap((output) => output.exports)) {
      const contents = `export { ${name} } from ${JSON.stringify(entry)};`;
      code.set(name, buildSync({ ...options, stdin: { contents, resolveDir: root } }).outputFiles[0].text);
    }
  }
  return code;
}

export function pickMap() {
  const partials = corePartials().map((name) => ({ name, ...analyse(compilePartial(name)) }));
  const styled = [...new Set(partials.flatMap((partial) => partial.selectors.join(" ").match(/(?<=[.#])[a-zA-Z][\w-]*/g) ?? []))];
  const map = {};
  for (const [name, code] of [...exportCode()].sort(([a], [b]) => a.localeCompare(b))) {
    const words = expand(wordsOf(code), styled);
    const needed = new Set(
      partials.filter((partial) => partial.selectors.some((list) => splitList(list).some((one) => matches(one, words)))).map((partial) => partial.name),
    );
    for (;;) {
      const chosen = partials.filter((partial) => needed.has(partial.name));
      const defined = new Set(chosen.flatMap((partial) => [...partial.keyframes]));
      const missing = partials.find((partial) => chosen.some((user) => [...user.animations].some((animation) => !defined.has(animation) && partial.keyframes.has(animation))));
      if (!missing) break;
      needed.add(missing.name);
    }
    map[name] = partials.filter((partial) => needed.has(partial.name)).map((partial) => partial.name);
  }
  return map;
}

export function pickMapScss() {
  const list = (names) => `(${names.map((name) => `"${name}"`).join(", ")}${names.length === 1 ? "," : ""})`;
  const lines = Object.entries(pickMap()).map(([name, partials]) => `  "${name}": ${list(partials)},`);
  return `// Generated by scripts/pick-map.mjs, do not edit.\n$map: (\n${lines.join("\n")}\n);\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(inRoot("scss/_pick-map.scss"), pickMapScss());
