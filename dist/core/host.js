const NOTHING = {
    saveDialogBox: () => Promise.resolve(),
    loadCustomColors: () => Promise.resolve([]),
    saveCustomColors: (colors) => Promise.resolve(colors),
    startUpdate: () => Promise.resolve({ state: "failed", message: "" }),
    openTab: () => undefined,
    autoCloseChanged: () => undefined,
    saveTheme: () => undefined,
};
let handlers = NOTHING;
/** Replaces the whole configuration: the given handlers are used, all others (also those of an earlier call) fall back to their harmless defaults.
 *  Pass `requires` to be told about handlers the app forgot. */
export const configureReactLib = (next, options = {}) => {
    handlers = { ...NOTHING, ...next };
    const missing = (options.requires ?? []).filter((name) => next[name] === undefined);
    if (missing.length)
        console.warn(`[react-lib] Handler fehlt, die Lib nutzt dafür wirkungslose Standardfunktionen: ${missing.join(", ")}`);
};
export const reactLibHandlers = () => handlers;
