import type { AdminThunks } from "./thunks.js";
import { type AdminConsoleProps, type AdminLogEntry, type AdminLogLevel, type AdminPanel, type AdminTexts } from "./types.js";
export declare const MAX_SENDER_CHARS = 60;
/** Whether a log line passes the text filter and the level filter. */
export declare function matchesLogFilter(entry: AdminLogEntry, text: string, level: AdminLogLevel): boolean;
/** The state of one server in the store (the empty panel before the first answer). */
export declare const useAdminPanel: (panel: string) => AdminPanel;
interface ViewDeps {
    texts: AdminTexts;
    thunks: AdminThunks;
    senderStorageKey: string;
}
/** The components of one console; `createAdminConsole` binds them to its texts and calls. */
export declare function createAdminViews({ texts, thunks, senderStorageKey }: ViewDeps): {
    AdminConsole: ({ panel, composer, actionsHeading, children }: AdminConsoleProps) => import("react").JSX.Element;
    AdminLog: ({ panel, canClear }: {
        panel: string;
        canClear?: boolean;
    }) => import("react").JSX.Element;
};
export {};
