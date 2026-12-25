import { type PayloadAction } from "@reduxjs/toolkit";
import type { ActivityTask } from "./types.js";
export interface ActivityState {
    /** Tasks in start order; the newest is the last one. */
    tasks: ActivityTask[];
}
export declare const { taskStarted, taskSlow, taskEnded }: import("@reduxjs/toolkit").CaseReducerActions<{
    taskStarted: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<ActivityState>, { payload }: PayloadAction<Omit<ActivityTask, "slow">>) => void;
    taskSlow: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<ActivityState>, { payload }: PayloadAction<number>) => void;
    taskEnded: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<ActivityState>, { payload }: PayloadAction<number>) => void;
}, "activity">;
export declare const activityReducer: import("@reduxjs/toolkit").Reducer<ActivityState>;
