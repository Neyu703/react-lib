import type { SceneColors } from "./scenes.js";
export type RenderSettings = {
    colors: SceneColors;
    /** Factor on the scene's own pace. */
    speed: number;
    /** Upper bound of frames per second. */
    fps: number;
    /** Canvas pixels per CSS pixel. */
    renderScale: number;
    paused: boolean;
    /** Whether the pointer moves the scene. */
    interactive: boolean;
};
export type Renderer = {
    update(settings: RenderSettings): void;
    destroy(): void;
};
export declare function hexToRgb(hex: string): [number, number, number];
/**
 * Draws one fragment shader over the canvas. Runs only while the canvas is on screen, the tab is
 * visible and motion is wanted. Throws without WebGL2.
 */
export declare function createRenderer(canvas: HTMLCanvasElement, fragment: string, initial: RenderSettings): Renderer;
