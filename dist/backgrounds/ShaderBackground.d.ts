import { type SceneColors, type SceneId } from "./scenes.js";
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
export declare function ShaderBackground({ scene, colors, speed, fps, renderScale, paused, intensity, variant, interactive, image, className, onError, }: ShaderBackgroundProps): import("react").JSX.Element;
