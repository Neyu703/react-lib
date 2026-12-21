/** Calls `notify` whenever the system switches between light and dark; returns the unsubscribe function. */
export declare function subscribeToSystemDark(notify: () => void): () => void;
/** True while the operating system prefers dark; re-renders when that changes. */
export declare function useSystemDark(): boolean;
