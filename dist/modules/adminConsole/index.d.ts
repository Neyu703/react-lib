import type { AdminConsoleOptions } from "./types.js";
/** Module form: `reducerKey` + `reducer` for `createReactLibReducers`. The components come from `createAdminConsole`, because they need the app's server API. */
export declare const adminConsoleModule: {
    readonly reducerKey: "adminConsole";
    readonly reducer: import("@reduxjs/toolkit").Reducer<import("./slice.js").AdminConsoleState>;
};
/**
 * The admin console of a server: status strip, sessions, actions (message, update request, server update) and a live log.
 * Returns the thunks to dispatch (`loadPanel`, `loadStatus`, `loadLog`, ...) and the components `AdminConsole` and `AdminLog`.
 * The app polls: dispatch a load thunk now and then.
 */
export declare function createAdminConsole({ api, locale, texts: textOverrides, maxLogEntries, senderStorageKey, needsLogin, }: AdminConsoleOptions): {
    loadStatus: (panel: string) => import("./thunks.js").AdminThunk<Promise<void>>;
    loadLog: (panel: string) => import("./thunks.js").AdminThunk<Promise<void>>;
    loadPanel: (panel: string) => import("./thunks.js").AdminThunk<Promise<void>>;
    signedIn: () => {
        payload: undefined;
        type: "adminConsole/adminSignedIn";
    };
    sendMessage: (panel: string, account: string, content: import("../../messages/draft.js").MessageContent, sender: string) => import("./thunks.js").AdminThunk<Promise<boolean>>;
    requestUpdate: (panel: string, account: string) => import("./thunks.js").AdminThunk<Promise<void | null>>;
    updateServer: (panel: string) => import("./thunks.js").AdminThunk<Promise<import("./types.js").AdminUpdateResult | null>>;
    AdminConsole: ({ panel, composer, actionsHeading, children }: import("./types.js").AdminConsoleProps) => import("react").JSX.Element;
    AdminLog: ({ panel, canClear }: {
        panel: string;
        canClear?: boolean;
    }) => import("react").JSX.Element;
};
export { ADMIN_TEXTS } from "./texts.js";
export { adminLogAppended, adminPanelPatched, adminSignedIn, type AdminConsoleState, } from "./slice.js";
export { selectAdminPanel, type AdminRoot } from "./select.js";
export { matchesLogFilter, useAdminPanel } from "./views.js";
export type { AdminThunk, AdminThunks } from "./thunks.js";
export * from "./types.js";
