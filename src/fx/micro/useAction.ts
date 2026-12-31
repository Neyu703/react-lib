import { useCallback, useEffect, useRef, useState } from "react";

export type ActionState = "idle" | "busy" | "done" | "error";

/** Runs an action that may return a promise and walks through busy, done or error and back to idle.
 *  A second start while one is running or showing its result is ignored. */
export function useAction(action: () => unknown, settleMs = 1600): [ActionState, () => void] {
  const [state, setState] = useState<ActionState>("idle");
  const running = useRef(false);
  const mounted = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const settle = useCallback(
    (result: "done" | "error"): void => {
      if (!mounted.current) return;
      setState(result);
      timer.current = setTimeout(() => {
        running.current = false;
        setState("idle");
      }, settleMs);
    },
    [settleMs],
  );

  const run = (): void => {
    if (running.current) return;
    running.current = true;
    setState("busy");
    void new Promise((resolve) => resolve(action())).then(
      () => settle("done"),
      () => settle("error"),
    );
  };

  return [state, run];
}
