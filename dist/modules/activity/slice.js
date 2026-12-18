import { createSlice } from "@reduxjs/toolkit";
const activitySlice = createSlice({
    name: "activity",
    initialState: { tasks: [] },
    reducers: {
        taskStarted: (state, { payload }) => {
            state.tasks.push({ ...payload, slow: false });
        },
        taskSlow: (state, { payload }) => {
            const task = state.tasks.find((candidate) => candidate.id === payload);
            if (task)
                task.slow = true;
        },
        taskEnded: (state, { payload }) => {
            state.tasks = state.tasks.filter((task) => task.id !== payload);
        },
    },
});
export const { taskStarted, taskSlow, taskEnded } = activitySlice.actions;
export const activityReducer = activitySlice.reducer;
