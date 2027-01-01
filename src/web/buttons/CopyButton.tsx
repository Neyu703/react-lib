import { type MouseEvent, useEffect, useRef, useState } from "react";
import { Button, type ButtonSize, type ButtonVariant } from "./Button.js";
import { copyText } from "../hooks/clipboard.js";

type Props = {
  /** The text that goes to the clipboard when the button is pressed. */
  text: string;
  /** Label while idle; German default like the rest of the lib. */
  label?: string;
  /** Label for the short confirmation after a successful copy. */
  copiedLabel?: string;
  /** Label for the short notice after a failed copy. */
  failedLabel?: string;
  /** How long the confirmation stays, in milliseconds. */
  feedbackMs?: number;
  variant?: ButtonVariant;
  size?: ButtonSize;
};

/** Copies `text` and shows `copiedLabel` (or `failedLabel`) for a moment. The button does not shrink meanwhile. */
export function CopyButton({
  text,
  label = "Kopieren",
  copiedLabel = "Kopiert",
  failedLabel = "Nicht kopiert",
  feedbackMs = 1500,
  variant,
  size,
}: Props) {
  const [feedback, setFeedback] = useState<"copied" | "failed" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = (event: MouseEvent<HTMLButtonElement>): void => {
    const button = event.currentTarget;
    // a second copy during the feedback must not take the feedback's width as the idle one
    button.style.minWidth ||= `${button.offsetWidth}px`;
    const show = (result: "copied" | "failed"): void => {
      setFeedback(result);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        button.style.minWidth = "";
        setFeedback(null);
      }, feedbackMs);
    };
    copyText(text).then(
      () => show("copied"),
      () => show("failed"),
    );
  };

  return (
    <Button variant={variant} size={size} onClick={copy} aria-live="polite">
      {feedback === "copied" ? copiedLabel : feedback === "failed" ? failedLabel : label}
    </Button>
  );
}
