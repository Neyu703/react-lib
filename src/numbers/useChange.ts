import { useState } from "react";

export interface Change<T> {
  now: T;
  /** The value before the last change; `undefined` until there was one. */
  before: T | undefined;
  /** Counts the changes. As a `key` it restarts a CSS animation. */
  run: number;
}

/** Remembers what a value was before it changed. */
export function useChange<T>(value: T): Change<T> {
  const [change, setChange] = useState<Change<T>>({ now: value, before: undefined, run: 0 });
  if (Object.is(change.now, value)) return change;
  const next = { now: value, before: change.now, run: change.run + 1 };
  setChange(next);
  return next;
}
