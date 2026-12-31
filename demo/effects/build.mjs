// node demo/effects/build.mjs <out.html>: the whole click-through page in one file.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import { compile } from "sass";

const here = (file) => fileURLToPath(new URL(file, import.meta.url));
const out = process.argv[2];
if (!out) throw new Error("usage: node demo/effects/build.mjs <out.html>");

const result = await build({
  entryPoints: [here("main.tsx")],
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
});
const script = result.outputFiles[0].text.replaceAll("</script", "<\\/script");
const style = compile(here("page.scss"), { style: "compressed", charset: false }).css;
writeFileSync(
  out,
  `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>react-lib Effekte</title><style>${style}</style></head><body><div id="root"></div><script>${script}</script></body></html>`,
);
