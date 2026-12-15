interface CalendarToggleButtonProps {
    open: boolean;
    disabled?: boolean;
    onClick: () => void;
}
/** The calendar icon button next to a date or week input. */
export declare function CalendarToggleButton({ open, disabled, onClick }: CalendarToggleButtonProps): import("react").JSX.Element;
export {};
