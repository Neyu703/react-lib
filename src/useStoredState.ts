import { useCallback, useState } from "react";

/** Reads the JSON value under `key` from `localStorage`; `fallback` when it is missing, unreadable or the storage is blocked. */
export function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

/** Writes `value` as JSON under `key`; with blocked storage the value lasts until the next reload only. */
export function writeStored(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage blocked or full
  }
}

/** State that survives reloads: read once from `localStorage` under `key`, written on every change. `fallback` must be JSON-serialisable. */
export function useStoredState<T>(
  key: string,
  fallback: T,
): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => readStored(key, fallback));
  const update = useCallback(
    (next: T): void => {
      setValue(next);
      writeStored(key, next);
    },
    [key],
  );
  return [value, update];
}
