import { useCallback, useState } from "react";
/** Reads the JSON value under `key` from `localStorage`; `fallback` when it is missing, unreadable or the storage is blocked. */
export function readStored(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
    }
    catch {
        return fallback;
    }
}
/** Writes `value` as JSON under `key`; with blocked storage the value lasts until the next reload only. */
export function writeStored(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    }
    catch {
        // storage blocked or full
    }
}
/** State that survives reloads: read once from `localStorage` under `key`, written on every change. `fallback` must be JSON-serialisable. */
export function useStoredState(key, fallback) {
    const [value, setValue] = useState(() => readStored(key, fallback));
    const update = useCallback((next) => {
        setValue(next);
        writeStored(key, next);
    }, [key]);
    return [value, update];
}
