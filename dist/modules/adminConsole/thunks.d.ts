import type { ThunkAction, UnknownAction } from "@reduxjs/toolkit";
import type { MessageContent } from "../../messages/draft.js";
import type { AdminApi, AdminTexts } from "./types.js";
import { type AdminRoot } from "./select.js";
export type AdminThunk<Result> = ThunkAction<Result, AdminRoot, undefined, UnknownAction>;
export interface AdminThunkOptions {
    api: AdminApi;
    texts: AdminTexts;
    maxLogEntries: number;
    needsLogin: (message: string) => boolean;
}
/** The calls of the console as thunks bound to one server API; `createAdminConsole` builds them. */
export declare function createAdminThunks({ api, texts, maxLogEntries, needsLogin }: AdminThunkOptions): {
    /** Reads the status. A failure becomes the panel's error. */
    loadStatus: (panel: string) => AdminThunk<Promise<void>>;
    /** Reads the log lines after the last known one. */
    loadLog: (panel: string) => AdminThunk<Promise<void>>;
    /** Status, then the new log lines; a failure shows once. */
    loadPanel: (panel: string) => AdminThunk<Promise<void>>;
    /** Tells every panel that the user signed in. */
    signedIn: () => {
        payload: undefined;
        type: "adminConsole/adminSignedIn";
    };
    /** Resolves to true when at least one client received the message. */
    sendMessage: (panel: string, account: string, content: MessageContent, sender: string) => AdminThunk<Promise<boolean>>;
    requestUpdate: (panel: string, account: string) => AdminThunk<Promise<void | null>>;
    updateServer: (panel: string) => AdminThunk<Promise<import("./types.js").AdminUpdateResult | null>>;
};
export type AdminThunks = ReturnType<typeof createAdminThunks>;
