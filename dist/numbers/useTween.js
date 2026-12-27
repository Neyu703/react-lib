import { useEffect, useRef, useState } from "react";
import { motionMs } from "../useFlip.js";
/**
 * Follows `target` smoothly and returns the value to draw. A new target takes over from wherever the last run stands.
 * `stretch` multiplies the length set by `--motion`; with the animations switched off the value jumps.
 */
export function useTween(target, stretch = 4) {
    const [shown, setShown] = useState(target);
    const at = useRef(target);
    useEffect(() => {
        const from = at.current;
        if (Object.is(from, target))
            return undefined;
        const show = (value) => {
            at.current = value;
            setShown(value);
        };
        const duration = motionMs() * stretch;
        // Something that is no number cannot be approached
        if (duration <= 0 || !Number.isFinite(target - from)) {
            show(target);
            return undefined;
        }
        const start = performance.now();
        let frame = requestAnimationFrame(function step(now) {
            const progress = Math.min(1, Math.max(0, (now - start) / duration));
            if (progress === 1) {
                show(target);
                return;
            }
            show(from + (target - from) * (1 - (1 - progress) ** 3));
            frame = requestAnimationFrame(step);
        });
        return () => cancelAnimationFrame(frame);
    }, [target, stretch]);
    return shown;
}
