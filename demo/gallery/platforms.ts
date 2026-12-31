import * as native from "../../src/native/index.js";
import type { Module } from "./catalog.js";

export type Platforms = "both" | "web" | "native";

/** Where a card's exports work, read from the entry points themselves. */
export function platformsOf(names: readonly string[], module: Module): Platforms {
  if (module.startsWith("/native")) return "native";
  return module === "" && names.some((name) => name in native) ? "both" : "web";
}
