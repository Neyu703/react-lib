import { type SceneColors, type SceneId } from "./scenes.js";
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
export declare function ShaderBackground({ scene, colors, speed, fps, renderScale, paused, interactive, className, onError, }: ShaderBackgroundProps): import("react").JSX.Element;
