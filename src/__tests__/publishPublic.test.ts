import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { leaks, publicManifest, publish } from "../../scripts/public/publish";

const original = Array.from({ length: 14 }, (_, at) => `const original${at} = ${at};`).join("\n");

describe("publish public mirror", () => {
  let temp = "";
  let root = "";
  let out = "";
  const write = (base: string, path: string, content: string): void => {
    mkdirSync(dirname(join(base, path)), { recursive: true });
    writeFileSync(join(base, path), content);
  };

  beforeEach(() => {
    temp = mkdtempSync(join(tmpdir(), "public-"));
    root = join(temp, "root");
    out = join(temp, "out");
    write(root, "package.json", JSON.stringify({
      version: "1.2.3",
      devDependencies: { vitest: "1" },
      exports: { ".": "./dist/index.js", "./bits/*": "./vendor/react-bits/src/*" },
      peerDependencies: { react: "^19", gsap: "^3" },
      peerDependenciesMeta: { gsap: { optional: true } },
    }));
    write(root, "dist/index.js", "export const own = 1;\n");
    write(root, "vendor/react-bits/src/Aurora.tsx", original);
    write(root, "vendor/react-bits/peers.json", '["gsap"]');
  });

  afterEach(() => rmSync(temp, { recursive: true, force: true }));

  it("copies own code only and keeps .git", () => {
    write(out, ".git/HEAD", "ref");
    write(out, "stale.txt", "old");
    expect(publish(root, out)).toBe("1.2.3");
    expect(readFileSync(join(out, ".git/HEAD"), "utf8")).toBe("ref");
    expect(() => readFileSync(join(out, "stale.txt"))).toThrow();
    const manifest = JSON.parse(readFileSync(join(out, "package.json"), "utf8")) as Record<string, unknown>;
    expect(manifest).toEqual({
      version: "1.2.3",
      exports: { ".": "./dist/index.js" },
      peerDependencies: { react: "^19" },
      peerDependenciesMeta: {},
    });
  });

  it("works without vendored code", () => {
    rmSync(join(root, "vendor"), { recursive: true });
    expect(publish(root, out)).toBe("1.2.3");
    expect(publicManifest({ exports: {} }, [])).toEqual({ exports: {}, peerDependencies: {}, peerDependenciesMeta: {} });
  });

  it.each([
    ["a whole file", original],
    ["a copied block", `// renamed\n${original}\nexport {};`],
    ["an import", 'import x from "../vendor/react-bits/src/Aurora";'],
  ])("refuses %s", (_, content) => {
    write(root, "dist/leak.js", content);
    expect(() => publish(root, out)).toThrow("Originale");
    expect(leaks(root, out)).toEqual([join("dist", "leak.js")]);
  });

  it("needs a build", () => {
    rmSync(join(root, "dist"), { recursive: true });
    expect(() => publish(root, out)).toThrow("pnpm build");
  });
});
