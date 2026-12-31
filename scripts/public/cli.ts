// pnpm publish:public <checkout of react-lib-public> [--push]
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { publish } from "./publish.ts";

const { values, positionals } = parseArgs({ allowPositionals: true, options: { push: { type: "boolean" } } });
const [target] = positionals;
if (!target || !existsSync(join(target, ".git"))) throw new Error("Ziel muss ein Git-Checkout von react-lib-public sein.");

const out = resolve(target);
const version = publish(fileURLToPath(new URL("../..", import.meta.url)), out);
const git = (...args: string[]): string => execFileSync("git", args, { cwd: out, encoding: "utf8" });

git("add", "-A");
if (git("status", "--porcelain")) git("commit", "-m", `release: ${version}`);
if (!git("tag", "--list", `v${version}`).trim()) git("tag", "-m", `v${version}`, `v${version}`);
if (values.push) git("push", "origin", "HEAD", `v${version}`);
console.log(`v${version} in ${out} ${values.push ? "gepusht" : "committet, noch nicht gepusht"}.`);
