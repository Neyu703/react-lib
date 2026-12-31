import { useEffect, useRef } from "react";
import { createRenderer, type Renderer, type RenderSettings } from "./renderer.js";
import { sceneOf, type SceneColors, type SceneId } from "./scenes.js";

export type ShaderBackgroundProps = {
  scene: SceneId;
  /** Replaces the scene's own three colours. */
  colors?: SceneColors;
  speed?: number;
  fps?: number;
  renderScale?: number;
  paused?: boolean;
  /** How strongly the scene stands out from its ground, 0 to 1. */
  intensity?: number;
  /** One of the scene's `variants`; unknown names draw the first one. */
  variant?: string;
  interactive?: boolean;
  /** Picture the `grid` scene bends, from the same origin or served with CORS. */
  image?: string;
  className?: string;
  /** Without WebGL2 or with a broken driver a still gradient stands in and this is told why. */
  onError?: (error: Error) => void;
};

/**
 * An animated WebGL2 background that fills its parent. Decorative only: hidden from assistive
 * technology, takes no clicks, and stands still with reduced motion.
 */
export function ShaderBackground({
  scene,
  colors,
  speed = 1,
  fps = 30,
  renderScale = 0.75,
  paused = false,
  intensity = 1,
  variant,
  interactive = true,
  image,
  className,
  onError,
}: ShaderBackgroundProps) {
  const box = useRef<HTMLDivElement>(null);
  const renderer = useRef<Renderer | null>(null);
  const settings: RenderSettings = {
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
    const host = box.current as HTMLDivElement;
    // a new canvas per scene: a released WebGL context cannot be taken again
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    host.appendChild(canvas);
    try {
      renderer.current = createRenderer(canvas, sceneOf(scene).fragment, latest.current.settings);
    } catch (error) {
      canvas.remove();
      const [ground, first, second] = latest.current.settings.colors;
      host.style.background = `radial-gradient(120% 90% at 20% 0%, color-mix(in srgb, ${first} 30%, transparent), transparent 70%), radial-gradient(100% 80% at 90% 100%, color-mix(in srgb, ${second} 26%, transparent), transparent 70%), ${ground}`;
      latest.current.onError?.(error as Error);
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

  return (
    <div
      ref={box}
      className={className}
      aria-hidden="true"
      style={{ width: "100%", height: "100%", overflow: "hidden", pointerEvents: "none" }}
    />
  );
}
