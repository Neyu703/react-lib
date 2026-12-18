import type { ActivityTask } from "./types.js";
export interface ActivityState {
    /** Tasks in start order; the newest is the last one. */
    tasks: ActivityTask[];
}
export declare const taskStarted: import("@reduxjs/toolkit").ActionCreatorWithPayload<Omit<ActivityTask, "slow">, "activity/taskStarted">, taskSlow: import("@reduxjs/toolkit").ActionCreatorWithPayload<number, "activity/taskSlow">, taskEnded: import("@reduxjs/toolkit").ActionCreatorWithPayload<number, "activity/taskEnded">;
export declare const activityReducer: import("@reduxjs/toolkit").Reducer<ActivityState>;
