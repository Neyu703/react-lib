import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { createRenderer } from "./renderer.js";
import { sceneOf } from "./scenes.js";
/**
 * An animated WebGL2 background that fills its parent. Decorative only: hidden from assistive
 * technology, takes no clicks, and stands still with reduced motion.
 */
export function ShaderBackground({ scene, colors, speed = 1, fps = 30, renderScale = 0.75, paused = false, interactive = true, className, onError, }) {
    const box = useRef(null);
    const renderer = useRef(null);
    const settings = {
        colors: colors ?? sceneOf(scene).colors,
        speed,
        fps,
        renderScale,
        paused,
        interactive,
    };
    const latest = useRef({ settings, onError });
    latest.current = { settings, onError };
    useEffect(() => {
        const host = box.current;
        // a new canvas per scene: a released WebGL context cannot be taken again
        const canvas = document.createElement("canvas");
        canvas.style.cssText = "display:block;width:100%;height:100%";
        host.appendChild(canvas);
        try {
            renderer.current = createRenderer(canvas, sceneOf(scene).fragment, latest.current.settings);
        }
        catch (error) {
            canvas.remove();
            latest.current.onError?.(error);
        }
        return () => {
            renderer.current?.destroy();
            renderer.current = null;
            canvas.remove();
        };
    }, [scene]);
    const [base, accent, secondary] = settings.colors;
    useEffect(() => {
        renderer.current?.update(latest.current.settings);
    }, [base, accent, secondary, speed, fps, renderScale, paused, interactive]);
    return (_jsx("div", { ref: box, className: className, "aria-hidden": "true", style: { width: "100%", height: "100%", overflow: "hidden", pointerEvents: "none" } }));
}
