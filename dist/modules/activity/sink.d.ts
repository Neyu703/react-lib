import type { UnknownAction } from "@reduxjs/toolkit";
import type { ActivityTrackOptions } from "./types.js";
export interface ActivitySink {
    /** Runs the work (a promise, or a function starting one) and lists it as a task while it runs. Rejections pass through. */
    track<T>(label: string, work: Promise<T> | (() => Promise<T>)): Promise<T>;
}
/**
 * Connects request code with the store: `track` lists a task while the work runs and removes it in `finally`, so a failed request cannot leave the line stuck.
 * Ids count up per sink, so create one sink per store.
 */
export declare function createActivitySink(dispatch: (action: UnknownAction) => unknown, { slowAfterMs, hideBelowMs }?: ActivityTrackOptions): ActivitySink;
