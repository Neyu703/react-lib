import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ActivityTask } from "./types.js";

export interface ActivityState {
  /** Tasks in start order; the newest is the last one. */
  tasks: ActivityTask[];
}

const activitySlice = createSlice({
  name: "activity",
  initialState: { tasks: [] } as ActivityState,
  reducers: {
    taskStarted: (state, { payload }: PayloadAction<Omit<ActivityTask, "slow">>) => {
      state.tasks.push({ ...payload, slow: false });
    },
    taskSlow: (state, { payload }: PayloadAction<number>) => {
      const task = state.tasks.find((candidate) => candidate.id === payload);
      if (task) task.slow = true;
    },
    taskEnded: (state, { payload }: PayloadAction<number>) => {
      state.tasks = state.tasks.filter((task) => task.id !== payload);
    },
  },
});

export const { taskStarted, taskSlow, taskEnded } = activitySlice.actions;
export const activityReducer = activitySlice.reducer;
