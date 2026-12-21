/** Calls `notify` whenever the operating system switches between light and dark; returns the unsubscribe function. */
export declare const subscribeToSystemTheme: (notify: () => void) => (() => void);
/** True while the operating system prefers dark; re-renders when it changes (the effective mode of "auto" follows it). */
export declare const useSystemDark: () => boolean;
