export type ToggleBurstProps = {
    pressed: boolean;
    onChange: (pressed: boolean) => void;
    /** Accessible name, the same in both states. */
    label: string;
    kind?: "heart" | "bell" | "star";
    /** Shown beside the icon, e.g. the number of likes. */
    count?: number;
    disabled?: boolean;
    className?: string;
};
/** A toggle that celebrates being switched on: the heart beats, the bell rings, the star turns, dots fly off. */
export declare function ToggleBurst({ pressed, onChange, label, kind, count, disabled, className }: ToggleBurstProps): import("react").JSX.Element;
