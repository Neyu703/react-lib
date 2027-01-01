interface WheelProps {
    count: number;
    value: number;
    label: string;
    onSelect: (value: number) => void;
    /** Text of a value, also read out; two digits without it. */
    format?: (value: number) => string;
}
/** One endless scroll-snap wheel (like the iOS time picker): swipe, mouse wheel, drag, click on a number or ↑/↓. */
export declare function Wheel({ count, value, label, onSelect, format }: WheelProps): import("react").JSX.Element;
export {};
