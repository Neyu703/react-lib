import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AdminLogEntry, AdminPanel } from "./types.js";

export interface AdminConsoleState {
  panels: Record<string, AdminPanel>;
}

export const EMPTY_PANEL: AdminPanel = {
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
  initialState: { panels: {} } as AdminConsoleState,
  reducers: {
    adminPanelPatched: (
      state,
      { payload }: PayloadAction<{ panel: string; patch: Partial<AdminPanel> }>,
    ) => {
      state.panels[payload.panel] = {
        ...(state.panels[payload.panel] ?? EMPTY_PANEL),
        ...payload.patch,
      };
    },
    /** Adds new lines (lines at or below the last known id are dropped: overlapping reads must not show a line twice); a newer line of an idle group replaces the one already shown. Keeps the newest `max`. */
    adminLogAppended: (
      state,
      { payload }: PayloadAction<{ panel: string; entries: AdminLogEntry[]; max: number }>,
    ) => {
      const current = state.panels[payload.panel] ?? EMPTY_PANEL;
      const entries = payload.entries.filter((entry) => entry.id > current.lastLogId);
      const last = entries.at(-1);
      if (last === undefined) return;
      const groups = new Set(entries.flatMap((entry) => entry.group ?? []));
      const kept = current.log.filter(
        (entry) => entry.group === undefined || !groups.has(entry.group),
      );
      state.panels[payload.panel] = {
        ...current,
        lastLogId: last.id,
        log: [...kept, ...entries].slice(-payload.max),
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
