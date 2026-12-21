import type { AdminLogEntry, AdminPanel } from "./types.js";
export interface AdminConsoleState {
    panels: Record<string, AdminPanel>;
}
export declare const EMPTY_PANEL: AdminPanel;
export declare const adminPanelPatched: import("@reduxjs/toolkit").ActionCreatorWithPayload<{
    panel: string;
    patch: Partial<AdminPanel>;
}, "adminConsole/adminPanelPatched">, adminLogAppended: import("@reduxjs/toolkit").ActionCreatorWithPayload<{
    panel: string;
    entries: AdminLogEntry[];
    max: number;
}, "adminConsole/adminLogAppended">, adminSignedIn: import("@reduxjs/toolkit").ActionCreatorWithoutPayload<"adminConsole/adminSignedIn">;
export declare const adminConsoleReducer: import("@reduxjs/toolkit").Reducer<AdminConsoleState>;
