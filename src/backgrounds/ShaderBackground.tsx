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
  interactive?: boolean;
  className?: string;
  /** Without WebGL2 or with a broken driver the box stays empty and this is told why. */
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
  interactive = true,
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
    interactive,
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
      latest.current.onError?.(error as Error);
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

  return (
    <div
      ref={box}
      className={className}
      aria-hidden="true"
      style={{ width: "100%", height: "100%", overflow: "hidden", pointerEvents: "none" }}
    />
  );
}
