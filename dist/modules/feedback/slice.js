import { createSlice } from "@reduxjs/toolkit";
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
            state.toasts.push({ ...payload, id: state.nextId });
            state.nextId += 1;
        },
        dismissToast: (state, { payload }) => {
            state.toasts = state.toasts.filter((toast) => toast.id !== payload);
        },
    },
});
export const { showBanner, dismissBanner, showToast, dismissToast } = feedbackSlice.actions;
export const feedbackReducer = feedbackSlice.reducer;
