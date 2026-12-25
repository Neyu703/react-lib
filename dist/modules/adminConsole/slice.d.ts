import { type PayloadAction } from "@reduxjs/toolkit";
import type { AdminLogEntry, AdminPanel } from "./types.js";
export interface AdminConsoleState {
    panels: Record<string, AdminPanel>;
}
export declare const EMPTY_PANEL: AdminPanel;
export declare const { adminPanelPatched, adminLogAppended, adminSignedIn }: import("@reduxjs/toolkit").CaseReducerActions<{
    adminPanelPatched: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<AdminConsoleState>, { payload }: PayloadAction<{
        panel: string;
        patch: Partial<AdminPanel>;
    }>) => void;
    /** Adds new lines (lines at or below the last known id are dropped: overlapping reads must not show a line twice); a newer line of an idle group replaces the one already shown. Keeps the newest `max`. */
    adminLogAppended: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<AdminConsoleState>, { payload }: PayloadAction<{
        panel: string;
        entries: AdminLogEntry[];
        max: number;
    }>) => void;
    /** After a sign-in every panel may try again. */
    adminSignedIn: (state: import("@reduxjs/toolkit").WritableNonArrayDraft<AdminConsoleState>) => void;
}, "adminConsole">;
export declare const adminConsoleReducer: import("@reduxjs/toolkit").Reducer<AdminConsoleState>;
