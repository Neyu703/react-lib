import type { UnknownAction } from "@reduxjs/toolkit";
import { taskEnded, taskSlow, taskStarted } from "./slice.js";
import type { ActivityTrackOptions } from "./types.js";

export interface ActivitySink {
  /** Runs the work (a promise, or a function starting one) and lists it as a task while it runs. Rejections pass through. */
  track<T>(label: string, work: Promise<T> | (() => Promise<T>)): Promise<T>;
}

/**
 * Connects request code with the store: `track` lists a task while the work runs and removes it in `finally`, so a failed request cannot leave the line stuck.
 * Ids count up per sink, so create one sink per store.
 */
export function createActivitySink(
  dispatch: (action: UnknownAction) => unknown,
  { slowAfterMs = 4000, hideBelowMs = 0 }: ActivityTrackOptions = {},
): ActivitySink {
  let nextId = 1;
  const track = async <T>(label: string, work: Promise<T> | (() => Promise<T>)): Promise<T> => {
    const id = nextId;
    nextId += 1;
    const slowTimer = setTimeout(() => {
      dispatch(taskSlow(id));
    }, slowAfterMs);
    const show = (): void => {
      dispatch(taskStarted({ id, label, since: Date.now() }));
    };
    let showTimer: ReturnType<typeof setTimeout> | undefined;
    if (hideBelowMs > 0) showTimer = setTimeout(show, hideBelowMs);
    else show();
    try {
      return await (typeof work === "function" ? work() : work);
    } finally {
      clearTimeout(slowTimer);
      clearTimeout(showTimer);
      dispatch(taskEnded(id));
    }
  };
  return { track };
}
