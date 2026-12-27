export interface Change<T> {
    now: T;
    /** The value before the last change; `undefined` until there was one. */
    before: T | undefined;
    /** Counts the changes. As a `key` it restarts a CSS animation. */
    run: number;
}
/** Remembers what a value was before it changed. */
export declare function useChange<T>(value: T): Change<T>;
