import { createSlice } from "@reduxjs/toolkit";
export const EMPTY_PANEL = {
    status: null,
    error: "",
    needsLogin: false,
    log: [],
    lastLogId: 0,
    result: "",
    busy: false,
    filterText: "",
    level: "all",
    paused: false,
};
const adminConsoleSlice = createSlice({
    name: "adminConsole",
    initialState: { panels: {} },
    reducers: {
        adminPanelPatched: (state, { payload }) => {
            state.panels[payload.panel] = {
                ...(state.panels[payload.panel] ?? EMPTY_PANEL),
                ...payload.patch,
            };
        },
        /** Adds new lines; a newer line of an idle group replaces the one already shown. Keeps the newest `max`. */
        adminLogAppended: (state, { payload }) => {
            const last = payload.entries.at(-1);
            if (last === undefined)
                return;
            const current = state.panels[payload.panel] ?? EMPTY_PANEL;
            const groups = new Set(payload.entries.flatMap((entry) => entry.group ?? []));
            const kept = current.log.filter((entry) => entry.group === undefined || !groups.has(entry.group));
            state.panels[payload.panel] = {
                ...current,
                lastLogId: last.id,
                log: [...kept, ...payload.entries].slice(-payload.max),
            };
        },
        /** After a sign-in every panel may try again. */
        adminSignedIn: (state) => {
            for (const panel of Object.values(state.panels)) {
                panel.needsLogin = false;
                panel.error = "";
            }
        },
    },
});
export const { adminPanelPatched, adminLogAppended, adminSignedIn } = adminConsoleSlice.actions;
export const adminConsoleReducer = adminConsoleSlice.reducer;
