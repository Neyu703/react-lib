export type Status = "idle" | "busy" | "success" | "warning" | "error";
export type StatusMarkProps = {
    status: Status;
    /** Spoken and shown as tooltip; defaults to a German word for the status. */
    label?: string;
    size?: number;
    className?: string;
};
/** One round mark for a state: the ring spins while busy, then closes and draws its tick or cross. */
export declare function StatusMark({ status, label, size, className }: StatusMarkProps): import("react").JSX.Element;
