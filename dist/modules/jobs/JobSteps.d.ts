import type { JobStep } from "./types.js";
/** Zeigt Schritte, Zähler und Dauer eines Vorgangs an. Die App liefert die Schritte. */
export declare function JobSteps({ steps, id }: {
    steps: readonly JobStep[];
    id?: string;
}): import("react").JSX.Element;
