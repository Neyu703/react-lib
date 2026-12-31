import { useEffect, useRef, useState } from "react";

export interface QueuedInput<Args> {
  /** Stable key, e.g. for drawing the queue. */
  id: number;
  args: Args;
}

export type InputQueueOptions = {
  /** Further inputs are dropped while this many wait. */
  max?: number;
};

/** Like `useInputBuffer`, but every input waits its turn: while `blocked` they line up, and each time the block ends
 *  the oldest one runs. `run` should block again, else the queue empties at once. `queue` is what still waits.
 *  Never use it for submitting or anything with consequences. */
export function useInputQueue<Args extends unknown[]>(
  run: (...args: Args) => void,
  blocked: boolean,
  { max = 5 }: InputQueueOptions = {},
): { push: (...args: Args) => void; queue: QueuedInput<Args>[] } {
  const [queue, setQueue] = useState<QueuedInput<Args>[]>([]);
  const nextId = useRef(0);
  const latestRun = useRef(run);
  latestRun.current = run;

  useEffect(() => {
    const [first, ...rest] = queue;
    if (blocked || !first) return;
    setQueue(rest);
    latestRun.current(...first.args);
  }, [blocked, queue]);

  const push = (...args: Args): void => {
    if (!blocked && queue.length === 0) {
      latestRun.current(...args);
      return;
    }
    const id = nextId.current++;
    setQueue((waiting) => (waiting.length < max ? [...waiting, { id, args }] : waiting));
  };

  return { push, queue };
}
