interface TimeFieldProps {
    value: string;
    onChange: (value: string) => void;
    name?: string;
    required?: boolean;
    id?: string;
    disabled?: boolean;
}
/** Time field without free typing: click opens two endless wheels (hours, minutes), so only valid HH:MM values are possible. */
export declare function TimeField({ value, onChange, name, required, id, disabled }: TimeFieldProps): import("react").JSX.Element;
export {};
