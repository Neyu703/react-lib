import type { ReactNode } from "react";
import type { MessageContent } from "../../messages/draft.js";
export type AdminBuildClass = "newest" | "old" | "stale" | "source" | "unknown";
/** A connected client of the server; `idleSince` is only reported by servers that track idling. */
export interface AdminSession {
    account: string;
    user: string;
    computer: string;
    build: string;
    buildClass: AdminBuildClass;
    started: number;
    lastSeen: number;
    updating: boolean;
    idleSince?: number;
}
export interface AdminStatus {
    now: number;
    started: number;
    version: string;
    environment: string;
    address: string;
    database: string;
    requests: number;
    lastRequest: string;
    sessions: AdminSession[];
    giphy_key?: string;
}
/** A log line. Lines of one idle group share `group`; `count` says how often the group repeated. */
export interface AdminLogEntry {
    id: number;
    time: string;
    level: string;
    user: string;
    request: string;
    build: string;
    buildClass: AdminBuildClass | "";
    text: string;
    group?: number;
    count?: number;
}
export interface AdminUpdateResult {
    running: string;
    offered: string;
    available: boolean;
    started: boolean;
}
/** The target of an action: an account, or `ADMIN_ALL` for every connected client. */
export declare const ADMIN_ALL = "";
/** The REST calls of one server. `panel` names the instance (apps with one server ignore it). */
export interface AdminApi {
    status: (panel: string) => Promise<AdminStatus>;
    /** Log lines newer than the id `after`. */
    log: (panel: string, after: number) => Promise<AdminLogEntry[]>;
    /** Names of the accounts the message reached. */
    message: (panel: string, account: string, content: MessageContent & {
        sender: string;
    }) => Promise<string[]>;
    requestUpdate: (panel: string, account: string) => Promise<void>;
    updateServer: (panel: string) => Promise<AdminUpdateResult>;
}
export type AdminLogLevel = "all" | "warnings";
/** What the console knows about one server. */
export interface AdminPanel {
    status: AdminStatus | null;
    /** Why the last call failed ("" = fine). */
    error: string;
    /** The last failure was a missing sign-in (see `needsLogin` of the options). */
    needsLogin: boolean;
    log: AdminLogEntry[];
    lastLogId: number;
    /** Outcome of the last action ("" = none) and whether one is under way. */
    result: string;
    busy: boolean;
    filterText: string;
    level: AdminLogLevel;
    paused: boolean;
}
/** All visible texts; `ADMIN_TEXTS` has English and German sets. */
export interface AdminTexts {
    loading: string;
    notReachable: (error: string) => string;
    api: string;
    versionLine: (environment: string, version: string) => string;
    uptime: string;
    requests: string;
    noRequests: string;
    database: string;
    sessionsTitle: (count: number) => string;
    noSessions: string;
    columns: {
        account: string;
        computer: string;
        build: string;
        running: string;
        lastSeen: string;
        idle: string;
    };
    updating: string;
    seenAgo: (duration: string) => string;
    idleSince: (duration: string) => string;
    actions: string;
    target: string;
    allTargets: string;
    disconnected: (account: string) => string;
    sender: string;
    /** Visible label in front of the sender field. */
    senderLabel: string;
    /** Word behind the build number for a build class other than `unknown`. */
    buildState: (buildClass: AdminBuildClass) => string;
    senderPlaceholder: string;
    requestUpdate: string;
    requestUpdateConfirm: (label: string) => string;
    requestUpdateYes: string;
    updateServer: string;
    updateServerConfirm: string;
    updateServerYes: string;
    cancel: string;
    allLabel: string;
    nobodyReached: string;
    delivered: (accounts: string[]) => string;
    sendFailed: (detail: string) => string;
    updateRequested: (account: string) => string;
    serverUpdate: (result: AdminUpdateResult) => string;
    log: string;
    filter: string;
    filterPlaceholder: string;
    level: string;
    levelAll: string;
    levelWarnings: string;
    pause: string;
    clear: string;
    duration: (seconds: number) => string;
}
export interface AdminConsoleOptions {
    api: AdminApi;
    locale?: "en" | "de";
    texts?: Partial<AdminTexts>;
    /** Log lines kept per server; default 2000. */
    maxLogEntries?: number;
    /** localStorage key of the sender name. */
    senderStorageKey: string;
    /** Tells whether a failure message means "not signed in" (the panel then sets `needsLogin`). Default: never. */
    needsLogin?: (message: string) => boolean;
}
export interface AdminComposerProps {
    label: string;
    busy: boolean;
    giphyKey?: string;
    onSend: (content: MessageContent) => Promise<boolean>;
}
export interface AdminConsoleProps {
    panel: string;
    /** Draws the message editor (the lib's `MessageComposer` from `@neyu703/react-lib/messages`). */
    composer: (props: AdminComposerProps) => ReactNode;
    /** Shown above the actions. */
    actionsHeading?: ReactNode;
    /** Placed below the actions, e.g. `<AdminLog>`. */
    children?: ReactNode;
}
