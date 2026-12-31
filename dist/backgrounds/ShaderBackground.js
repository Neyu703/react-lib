import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { createRenderer } from "./renderer.js";
import { sceneOf } from "./scenes.js";
/**
 * An animated WebGL2 background that fills its parent. Decorative only: hidden from assistive
 * technology, takes no clicks, and stands still with reduced motion.
 */
export function ShaderBackground({ scene, colors, speed = 1, fps = 30, renderScale = 0.75, paused = false, intensity = 1, variant, interactive = true, image, className, onError, }) {
    const box = useRef(null);
    const renderer = useRef(null);
    const settings = {
        colors: colors ?? sceneOf(scene).colors,
        speed,
        fps,
        renderScale,
        paused,
        intensity,
        variant: Math.max(0, sceneOf(scene).variants?.indexOf(variant ?? "") ?? 0),
        interactive,
        image,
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
            const [ground, first, second] = latest.current.settings.colors;
            host.style.background = `radial-gradient(120% 90% at 20% 0%, color-mix(in srgb, ${first} 30%, transparent), transparent 70%), radial-gradient(100% 80% at 90% 100%, color-mix(in srgb, ${second} 26%, transparent), transparent 70%), ${ground}`;
            latest.current.onError?.(error);
        }
        return () => {
            renderer.current?.destroy();
            renderer.current = null;
            canvas.remove();
            host.style.background = "";
        };
    }, [scene]);
    const [base, accent, secondary] = settings.colors;
    useEffect(() => {
        renderer.current?.update(latest.current.settings);
    }, [base, accent, secondary, speed, fps, renderScale, paused, intensity, settings.variant, interactive, image]);
    return (_jsx("div", { ref: box, className: className, "aria-hidden": "true", style: { width: "100%", height: "100%", overflow: "hidden", pointerEvents: "none" } }));
}
