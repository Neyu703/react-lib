/** Original fragment shaders. Every scene gets the same uniforms and three colours. */
export type SceneId = "horizon" | "aurora" | "starfield" | "contour" | "silk" | "shards" | "fibres" | "rain" | "tunnel" | "lava" | "circuit" | "crystal" | "deepsea" | "galaxy" | "ripples";
/** Ground, accent and second accent as `#rrggbb`. */
export type SceneColors = readonly [base: string, accent: string, secondary: string];
export type Scene = {
    readonly id: SceneId;
    readonly label: string;
    readonly colors: SceneColors;
    readonly fragment: string;
};
export declare const SCENES: readonly Scene[];
export declare function sceneOf(id: SceneId): Scene;
/** The same scene for a whole local calendar day, the next one the day after. */
export declare function sceneOfDay(date: Date): Scene;
