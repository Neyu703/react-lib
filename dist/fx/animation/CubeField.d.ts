export type CubeFieldProps = {
    columns?: number;
    rows?: number;
    /** How far the pointer reaches, in cubes. */
    reach?: number;
    className?: string;
};
/** A field of cubes that turn towards the pointer and send a wave on a press. Decoration only. */
export declare function CubeField({ columns, rows, reach, className }: CubeFieldProps): import("react").JSX.Element;
