export type ActivityPoint = {
    label: string;
    value: number;
};
export type ActivityRibbonProps = {
    label: string;
    points: ActivityPoint[];
    format?: (value: number) => string;
    className?: string;
};
/** A strip of bars over time that grow in one after another. Point at it or use the arrow keys to read a bar. */
export declare function ActivityRibbon({ label, points, format, className }: ActivityRibbonProps): import("react").JSX.Element;
