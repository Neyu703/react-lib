interface CalendarToggleButtonProps {
  open: boolean;
  disabled?: boolean;
  onClick: () => void;
}

/** The calendar icon button next to a date or week input. */
export function CalendarToggleButton({ open, disabled, onClick }: CalendarToggleButtonProps) {
  return (
    <button
      type="button"
      className="date-toggle"
      disabled={disabled}
      aria-label="Kalender öffnen"
      aria-expanded={open}
      onClick={onClick}
    >
      <svg
        viewBox="0 0 16 16"
        width="14"
        height="14"
        aria-hidden="true"
      >
        <rect
          x="1.7"
          y="3"
          width="12.6"
          height="11"
          rx="2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path
          d="M1.7 6.6h12.6M5 1.5v3M11 1.5v3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
