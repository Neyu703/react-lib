import { useCallback, useEffect, useRef, useState } from "react";
/** Runs an action that may return a promise and walks through busy, done or error and back to idle.
 *  A second start while one is running or showing its result is ignored. */
export function useAction(action, settleMs = 1600) {
    const [state, setState] = useState("idle");
    const running = useRef(false);
    const mounted = useRef(true);
    const timer = useRef(undefined);
    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
            clearTimeout(timer.current);
        };
    }, []);
    const settle = useCallback((result) => {
        if (!mounted.current)
            return;
        setState(result);
        timer.current = setTimeout(() => {
            running.current = false;
            setState("idle");
        }, settleMs);
    }, [settleMs]);
    const run = () => {
        if (running.current)
            return;
        running.current = true;
        setState("busy");
        void new Promise((resolve) => resolve(action())).then(() => settle("done"), () => settle("error"));
    };
    return [state, run];
}
