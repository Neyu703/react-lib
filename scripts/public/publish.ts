// Builds the public mirror of react-lib: own, built code only. The vendored originals must never get there.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const COPIED = ["dist", "scss", "tsconfig.base.json", "README.md"];
const VENDOR = "vendor";
/** This many identical, non-trivial lines in a row count as copied code. */
const WINDOW = 10;

interface Manifest {
  exports: Record<string, unknown>;
  peerDependencies?: Record<string, string>;
  peerDependenciesMeta?: Record<string, unknown>;
  [key: string]: unknown;
}

function files(dir: string): string[] {
  if (!existsSync(dir)) return [];
  if (!statSync(dir).isDirectory()) return [dir];
  return readdirSync(dir).flatMap((entry) => files(join(dir, entry)));
}

function lines(path: string): string[] {
  return readFileSync(path, "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 3);
}

function windows(all: string[]): string[] {
  return all.length < WINDOW ? [] : all.slice(0, all.length - WINDOW + 1).map((_, at) => all.slice(at, at + WINDOW).join("\n"));
}

/** Lists every output file that holds or references vendored code. */
export function leaks(root: string, out: string): string[] {
  const vendored = files(join(root, VENDOR));
  const whole = new Set(vendored.map((file) => readFileSync(file, "utf8")));
  const blocks = new Set(vendored.flatMap((file) => windows(lines(file))));
  return files(out)
    .filter((file) => !relative(out, file).startsWith(".git"))
    .filter((file) => {
      const content = readFileSync(file, "utf8");
      return (
        whole.has(content) ||
        /(from|import|require|@use|@import)\s*\(?\s*["'][^"'\n]*vendor\//.test(content) ||
        windows(lines(file)).some((block) => blocks.has(block))
      );
    })
    .map((file) => relative(out, file));
}

export function publicManifest(manifest: Manifest, vendorPeers: string[]): Manifest {
  const { devDependencies, scripts, packageManager, ...rest } = manifest;
  const own = <T>(record: Record<string, T> | undefined, keep: (key: string) => boolean): Record<string, T> =>
    Object.fromEntries(Object.entries(record ?? {}).filter(([key]) => keep(key)));
  return {
    ...rest,
    exports: own(manifest.exports, (key) => !key.startsWith("./bits")),
    peerDependencies: own(manifest.peerDependencies, (name) => !vendorPeers.includes(name)),
    peerDependenciesMeta: own(manifest.peerDependenciesMeta, (name) => !vendorPeers.includes(name)),
  };
}

/** Replaces everything except `.git` in `out`; throws before anything vendored can be committed. */
export function publish(root: string, out: string): string {
  if (!existsSync(join(root, "dist"))) throw new Error("dist fehlt, erst 'pnpm build'.");
  mkdirSync(out, { recursive: true });
  for (const entry of readdirSync(out)) if (entry !== ".git") rmSync(join(out, entry), { recursive: true, force: true });
  for (const entry of COPIED) if (existsSync(join(root, entry))) cpSync(join(root, entry), join(out, entry), { recursive: true });

  const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as Manifest & { version: string };
  const peersFile = join(root, VENDOR, "react-bits/peers.json");
  const vendorPeers = existsSync(peersFile) ? (JSON.parse(readFileSync(peersFile, "utf8")) as string[]) : [];
  writeFileSync(join(out, "package.json"), `${JSON.stringify(publicManifest(manifest, vendorPeers), null, 2)}\n`);

  const found = leaks(root, out);
  if (found.length) throw new Error(`Originale im öffentlichen Paket, nichts veröffentlichen:\n  ${found.join("\n  ")}`);
  return manifest.version;
}
