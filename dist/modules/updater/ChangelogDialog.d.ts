import type { ChangelogData } from "./types.js";
/** Stable hue (0-359) per area name, so the same area always gets the same chip colour. */
export declare function areaHue(name: string): number;
export declare function ChangelogDialog({ data, onClose, }: {
    data: ChangelogData;
    onClose: (hidden: boolean) => void;
}): import("react").JSX.Element;
