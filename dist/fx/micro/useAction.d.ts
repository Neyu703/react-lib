export type ActionState = "idle" | "busy" | "done" | "error";
/** Runs an action that may return a promise and walks through busy, done or error and back to idle.
 *  A second start while one is running or showing its result is ignored. */
export declare function useAction(action: () => unknown, settleMs?: number): [ActionState, () => void];
