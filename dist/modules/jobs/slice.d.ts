import { type PayloadAction } from "@reduxjs/toolkit";
import type { JobView } from "./types.js";
export interface JobsState {
    /** null = no progress dialog. */
    view: JobView | null;
    /** Close the dialog by itself after a successful run. */
    autoClose: boolean;
}
export declare const { jobViewSet, jobViewCleared, jobAutoCloseSet }: import("@reduxjs/toolkit").CaseReducerActions<{
    jobViewSet: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<JobsState>, { payload }: PayloadAction<JobView>) => void;
    jobViewCleared: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<JobsState>) => void;
    jobAutoCloseSet: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<JobsState>, { payload }: PayloadAction<boolean>) => void;
}, "jobs">;
export declare const jobsReducer: import("@reduxjs/toolkit").Reducer<JobsState>;
