/** Reads the JSON value under `key` from `localStorage`; `fallback` when it is missing, unreadable or the storage is blocked. */
export declare function readStored<T>(key: string, fallback: T): T;
/** Writes `value` as JSON under `key`; with blocked storage the value lasts until the next reload only. */
export declare function writeStored(key: string, value: unknown): void;
/** State that survives reloads: read once from `localStorage` under `key`, written on every change. `fallback` must be JSON-serialisable. */
export declare function useStoredState<T>(key: string, fallback: T): [T, (value: T) => void];
