import { useEffect, useRef, useState } from "react";
import { Button, type ButtonSize, type ButtonVariant } from "./Button.js";
import { copyText } from "./clipboard.js";

type Props = {
  /** The text that goes to the clipboard when the button is pressed. */
  text: string;
  /** Label while idle; German default like the rest of the lib. */
  label?: string;
  /** Label for the short confirmation after a successful copy. */
  copiedLabel?: string;
  /** How long the confirmation stays, in milliseconds. */
  feedbackMs?: number;
  variant?: ButtonVariant;
  size?: ButtonSize;
};

/** Copies `text` and shows `copiedLabel` for a moment. A failed copy leaves the button idle. */
export function CopyButton({
  text,
  label = "Kopieren",
  copiedLabel = "Kopiert",
  feedbackMs = 1500,
  variant,
  size,
}: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = (): void => {
    copyText(text).then(
      () => {
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), feedbackMs);
      },
      () => undefined,
    );
  };

  return (
    <Button variant={variant} size={size} onClick={copy} aria-live="polite">
      {copied ? copiedLabel : label}
    </Button>
  );
}
