// Used by the web and the native examples.
import { useState, type ReactNode } from "react";

/** A controlled example that keeps its own value. */
export function Live<T>({ start, children }: { start: T; children: (value: T, set: (next: T) => void) => ReactNode }) {
  const [value, set] = useState(start);
  return <>{children(value, set)}</>;
}

export const OPTIONS = [
  ["day", "Tag"],
  ["week", "Woche"],
  ["month", "Monat"],
] as const;

export const MENU = [
  { id: "ordner", label: "Ordner" },
  { id: "dokument", label: "Dokument" },
  { id: "import", label: "Importieren", disabled: true },
  { id: "loeschen", label: "Alles löschen", danger: true },
];
