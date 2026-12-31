// Pulls the type declaration of every export out of dist/*.d.ts, so the gallery shows the real props.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const START = /^(?:export )?(?:declare )?(?:abstract )?(?:type|interface|function|const|class) (\w+)/;

/** Top-level declarations of one file by name, each with its doc comment; overloads are joined. */
function declarations(source) {
  const found = new Map();
  let comment = [];
  let name = "";
  let lines = [];
  const flush = () => {
    if (name) found.set(name, [found.get(name), lines.join("\n")].filter(Boolean).join("\n"));
    name = "";
  };
  for (const line of source.split("\n")) {
    const match = START.exec(line);
    if (line.startsWith("/**") || (comment.length && line.startsWith(" *"))) {
      flush();
      comment.push(line);
    } else if (match) {
      flush();
      name = match[1];
      lines = [...comment, line];
      comment = [];
    } else if (/^(import|export) /.test(line)) flush();
    else if (name) lines.push(line);
  }
  flush();
  return found;
}

/** `{ name: declaration }` of everything in `dist`, with the local types a declaration refers to. */
export function apiOf(dist) {
  const all = {};
  // The native parts have the same names as the web ones and are read on their own.
  const files = readdirSync(dist, { recursive: true }).filter((file) => file.endsWith(".d.ts") && !/^native[\\/]/.test(file));
  for (const file of files) {
    const own = declarations(readFileSync(join(dist, file), "utf8"));
    for (const [name, text] of own) {
      const used = new Set([name]);
      // grows while it is walked: types of types count too
      for (const at of used)
        for (const other of own.keys()) if (new RegExp(`\\b${other}\\b`).test(own.get(at))) used.add(other);
      used.delete(name);
      all[name] ??= [...[...used].map((other) => own.get(other)), text].join("\n\n");
    }
  }
  return all;
}
