/** Original fragment shaders. Every scene gets the same uniforms and three colours. */
export type SceneId = "horizon" | "aurora" | "starfield" | "contour" | "silk" | "shards" | "fibres" | "rain" | "tunnel" | "lava" | "circuit" | "crystal" | "deepsea" | "galaxy" | "ripples" | "mesh" | "veil" | "blinds" | "plasma" | "dots" | "grid" | "tiles" | "beams" | "pillar" | "lightning" | "radar" | "prism" | "particles" | "orb" | "bubbles" | "terminal" | "dither" | "crt" | "hyperspeed" | "swirl" | "heat" | "metal" | "ferro" | "ink" | "waves" | "patterns" | "spiral" | "needles" | "threads";
/** Ground, accent and second accent as `#rrggbb`. */
export type SceneColors = readonly [base: string, accent: string, secondary: string];
export type Scene = {
    readonly id: SceneId;
    readonly label: string;
    readonly colors: SceneColors;
    readonly fragment: string;
    /** Looks of the same shader, the first one is the default. */
    readonly variants?: readonly string[];
};
export declare const SCENES: readonly Scene[];
export declare function sceneOf(id: SceneId): Scene;
/** The same scene for a whole local calendar day, the next one the day after. */
export declare function sceneOfDay(date: Date): Scene;
