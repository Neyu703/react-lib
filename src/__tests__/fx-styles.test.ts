import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const folder = "scss/fx";

/** Names found by `pattern` in more than one place across the effect styles. */
function repeated(pattern: RegExp, group: (file: string) => string): string[] {
  const seen = new Map<string, Set<string>>();
  for (const file of readdirSync(folder)) {
    for (const [, name = ""] of readFileSync(`${folder}/${file}`, "utf8").matchAll(pattern)) {
      seen.set(name, (seen.get(name) ?? new Set()).add(group(file)));
    }
  }
  return [...seen].filter(([, places]) => places.size > 1).map(([name]) => name);
}

describe("effect styles", () => {
  it("defines every animation name once, since a later one would replace it everywhere", () => {
    expect(repeated(/@keyframes\s+([\w-]+)/g, (file) => file)).toEqual([]);
  });

  it("keeps the class names of the groups apart", () => {
    expect(repeated(/^\.(fx-[\w-]+)(?=[\s,:{.[])/gm, (file) => file.split(/[-.]/)[0] ?? file)).toEqual([]);
  });
});
