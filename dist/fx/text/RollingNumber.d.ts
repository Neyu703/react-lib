export type RollingNumberProps = {
    value: number;
    format?: (value: number) => string;
    className?: string;
};
/** Every digit sits on a wheel and rolls to its new place; the other characters stay where they are. */
export declare function RollingNumber({ value, format, className }: RollingNumberProps): import("react").JSX.Element;
