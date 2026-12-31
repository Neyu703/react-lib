import { durationText } from "../../shared/format.js";
/** The prefix only once: some servers already send their connection errors with it. */
const prefixed = (prefix, error) => error.startsWith(prefix) ? error : `${prefix} ${error}`;
const GERMAN_BUILD_STATES = {
    newest: "neueste",
    old: "alt",
    stale: "veraltet",
    source: "Quellcode",
    unknown: "unbekannt",
};
const english = {
    loading: "Loading …",
    notReachable: (error) => prefixed("Not reachable:", error),
    api: "API",
    versionLine: (environment, version) => `${environment}, version ${version}`,
    uptime: "Uptime",
    requests: "Requests",
    noRequests: "none yet",
    database: "Database",
    sessionsTitle: (count) => `Connected instances (${count})`,
    noSessions: "No instance connected.",
    columns: {
        account: "Account",
        computer: "Computer",
        build: "Build",
        running: "Running",
        lastSeen: "Last seen",
        idle: "Idle",
    },
    updating: " (updating …)",
    buildState: (buildClass) => buildClass,
    seenAgo: (duration) => `${duration} ago`,
    idleSince: (duration) => `since ${duration}`,
    actions: "Actions",
    target: "To",
    allTargets: "All instances",
    disconnected: (account) => `${account} (disconnected)`,
    sender: "Sender",
    senderLabel: "From",
    senderPlaceholder: "your account",
    requestUpdate: "Request update",
    requestUpdateConfirm: (label) => `Ask ${label} to update?`,
    requestUpdateYes: "Yes",
    updateServer: "Update API",
    updateServerConfirm: "Update this API to the published version? It restarts.",
    updateServerYes: "Yes",
    cancel: "Cancel",
    allLabel: "all instances",
    nobodyReached: "Nobody reached (no matching instance connected).",
    delivered: (accounts) => `Delivered to: ${accounts.join(", ")}`,
    sendFailed: (detail) => detail,
    updateRequested: (account) => account === "" ? "Update requested from all." : `Update requested from ${account}.`,
    serverUpdate: (result) => result.started
        ? `Update to ${result.offered} started: the API restarts.`
        : `The API is up to date (${result.running}).`,
    log: "Log",
    filter: "Filter",
    filterPlaceholder: "Filter (name, path, build …)",
    level: "Level",
    levelAll: "Everything",
    levelWarnings: "Warnings and errors only",
    pause: "Pause",
    clear: "Clear",
    duration: (seconds) => durationText(seconds),
};
const germanDuration = (seconds) => {
    const total = Math.max(0, Math.floor(seconds));
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const parts = [];
    if (days)
        parts.push(`${days} ${days === 1 ? "Tag" : "Tage"}`);
    if (days || hours)
        parts.push(`${hours} Std`);
    if (days || hours || minutes)
        parts.push(`${minutes} Min`);
    parts.push(`${total % 60} Sek`);
    return parts.join(" ");
};
const german = {
    loading: "Lade Status …",
    notReachable: (error) => prefixed("Keine Verbindung zur API:", error),
    api: "API",
    versionLine: (environment, version) => `${environment}, Version ${version}`,
    uptime: "Laufzeit",
    requests: "Anfragen",
    noRequests: "noch keine",
    database: "Datenbank",
    sessionsTitle: (count) => `Verbundene Instanzen (${count})`,
    noSessions: "Keine Instanz verbunden.",
    columns: {
        account: "Konto",
        computer: "Rechner",
        build: "Build",
        running: "Läuft seit",
        lastSeen: "Zuletzt",
        idle: "Idle",
    },
    updating: " (aktualisiert sich …)",
    buildState: (buildClass) => GERMAN_BUILD_STATES[buildClass],
    seenAgo: (duration) => `vor ${duration}`,
    idleSince: (duration) => `seit ${duration}`,
    actions: "Aktionen",
    target: "Ziel",
    allTargets: "Alle Instanzen",
    disconnected: (account) => `${account} (nicht verbunden)`,
    sender: "Absender",
    senderLabel: "Von",
    senderPlaceholder: "Absender (leer = dein Konto)",
    requestUpdate: "Update anfordern",
    requestUpdateConfirm: (label) => `Update bei ${label} anfordern?`,
    requestUpdateYes: "Ja, anfordern",
    updateServer: "API aktualisieren",
    updateServerConfirm: "Die API jetzt auf die Version aus der Ablage aktualisieren? Sie startet dabei neu.",
    updateServerYes: "Ja, aktualisieren",
    cancel: "Abbrechen",
    allLabel: "alle Instanzen",
    nobodyReached: "Niemand erreicht (keine passende Instanz verbunden).",
    delivered: (accounts) => `Zugestellt an: ${accounts.join(", ")}`,
    sendFailed: (detail) => `Nachricht konnte nicht gesendet werden. (${detail})`,
    updateRequested: (account) => account === "" ? "Update bei allen angefordert." : `Update bei ${account} angefordert.`,
    serverUpdate: (result) => result.started
        ? `Update auf ${result.offered} gestartet: die API startet neu und dieses Fenster schließt sich.`
        : `Die API ist aktuell (${result.running}).`,
    log: "Log",
    filter: "Filtern",
    filterPlaceholder: "Filtern (Name, Pfad, Build …)",
    level: "Stufe",
    levelAll: "Alles",
    levelWarnings: "Nur Warnungen und Fehler",
    pause: "Pause",
    clear: "Leeren",
    duration: germanDuration,
};
/** The two text sets of the admin console; pass `texts` to the options to change single entries. */
export const ADMIN_TEXTS = { en: english, de: german };
