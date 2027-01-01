// Which selectors can match which code; used to build the pick map and to check the apps against it.

/** Splits at commas that are not inside brackets. */
export function splitList(selector) {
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
