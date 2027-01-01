import { createSlice } from "@reduxjs/toolkit";
import { isUrgent } from "../../shared/defaults.js";
const initialState = { nextId: 1, banners: [], toasts: [] };
const feedbackSlice = createSlice({
    name: "feedback",
    initialState,
    reducers: {
        showBanner: (state, { payload }) => {
            state.banners.push({ ...payload, id: state.nextId });
            state.nextId += 1;
        },
        dismissBanner: (state, { payload }) => {
            state.banners = state.banners.filter((banner) => banner.id !== payload);
        },
        showToast: (state, { payload }) => {
            const { autoHideMs, ...message } = payload;
            const stays = isUrgent(payload.kind);
            const toast = stays || autoHideMs === undefined ? message : { ...message, autoHideMs };
            const open = state.toasts.findIndex((item) => item.kind === toast.kind && item.text === toast.text);
            const previous = state.toasts[open];
            if (previous) {
                // A repeat moves to the end so it is visible again, keeps its id and restarts its timer.
                state.toasts.splice(open, 1);
                state.toasts.push({ ...toast, id: previous.id, count: (previous.count ?? 1) + 1 });
                return;
            }
            state.toasts.push({ ...toast, id: state.nextId });
            state.nextId += 1;
        },
        dismissToast: (state, { payload }) => {
            state.toasts = state.toasts.filter((toast) => toast.id !== payload);
        },
    },
});
export const { showBanner, dismissBanner, showToast, dismissToast } = feedbackSlice.actions;
export const feedbackReducer = feedbackSlice.reducer;
