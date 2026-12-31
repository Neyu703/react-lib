// The whole gallery in one HTML file: pnpm gallery [out.html] (default demo/gallery/out/index.html).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { compile } from "sass";

import { apiOf } from "./api.mjs";

const here = (file) => fileURLToPath(new URL(file, import.meta.url));
const out = process.argv[2] ?? here("out/index.html");

const result = await build({
  entryPoints: [here("main.tsx")],
  bundle: true,
  minify: true,
  keepNames: true,
  write: false,
  format: "iife",
  jsx: "automatic",
  alias: { "react-native": "react-native-web" },
  resolveExtensions: [".web.js", ".tsx", ".ts", ".js", ".json"],
  define: { global: "globalThis", "process.env.NODE_ENV": '"production"', __API__: JSON.stringify(apiOf(here("../../dist"))), __NATIVE_API__: JSON.stringify(apiOf(here("../../dist/native"))) },
});
const script = result.outputFiles[0].text.replaceAll("</script", "<\\/script");
// The effect demo styles every button on its page; here that must stay inside the stages' plain demo buttons,
// else it repaints the lib's own variants.
const DEMO_BUTTONS = /button:not\(\.fx-dock button[^{]*\{/;
const demoStyle = compile(here("page.scss"), { style: "compressed", charset: false }).css;
if (!DEMO_BUTTONS.test(demoStyle)) throw new Error("demo/effects/page.scss: button rule not found");
const style = demoStyle.replace(DEMO_BUTTONS, ".stage button:where(:not([class]),.big){");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(
  out,
  `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>react-lib Galerie</title><style>${style}</style></head><body><div id="root"></div><script>${script}</script></body></html>`,
);
console.log(out);
