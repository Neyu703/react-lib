import { useState } from "react";
import { IconButton } from "./IconButton.js";

type Props = {
  /** Accessible name of the trash button. */
  label: string;
  onDelete: () => void;
  /** Text of the second click; leaving the button takes it back. */
  armedText?: string;
  className?: string;
};

/** Deletes on the second click: the first turns the icon into a question, leaving the button (or Escape) takes it back. */
export function DeleteButton({ label, onDelete, armedText = "Löschen?", className }: Props) {
  const [armed, setArmed] = useState(false);
  const [escaped, setEscaped] = useState(false);
  if (!armed)
    return (
      <IconButton
        icon="trash"
        label={label}
        className={className}
        autoFocus={escaped}
        onClick={() => {
          setEscaped(false);
          setArmed(true);
        }}
      />
    );
  return (
    <button
      type="button"
      className={["delete-armed", className ?? ""].filter(Boolean).join(" ")}
      autoFocus
      onBlur={() => setArmed(false)}
      onMouseLeave={() => setArmed(false)}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        // a surrounding dialog stays open
        event.preventDefault();
        event.stopPropagation();
        setEscaped(true);
        setArmed(false);
      }}
      onClick={() => {
        setArmed(false);
        onDelete();
      }}
    >
      {armedText}
    </button>
  );
}
