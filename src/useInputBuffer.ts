import { useEffect, useRef } from "react";

export type InputBufferOptions = {
  /** A buffered input older than this is dropped instead of replayed. */
  windowMs?: number;
};

/** Returns a `run` that, while `blocked`, remembers the latest input and replays it once as soon as the block ends.
 *  For short, harmless blocks (an animation, a cooldown). Never use it for submitting or anything with consequences:
 *  there the input must be refused, not queued. */
export function useInputBuffer<Args extends unknown[]>(
  run: (...args: Args) => void,
  blocked: boolean,
  { windowMs = 500 }: InputBufferOptions = {},
): (...args: Args) => void {
  const pending = useRef<{ args: Args; at: number } | null>(null);
  const latestRun = useRef(run);
  latestRun.current = run;

  useEffect(() => {
    const waiting = pending.current;
    if (blocked || !waiting) return;
    pending.current = null;
    if (Date.now() - waiting.at <= windowMs) latestRun.current(...waiting.args);
  }, [blocked, windowMs]);

  return (...args: Args): void => {
    if (blocked) pending.current = { args, at: Date.now() };
    else latestRun.current(...args);
  };
}
