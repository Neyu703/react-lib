import { useCallback, useEffect, useRef, useState } from "react";

/** Copies through a hidden field; works without the clipboard API, which plain HTTP addresses do not get. */
function copyWithSelection(text: string): void {
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.className = "clipboard-field"; // off-screen, styled in _utilities.scss
  const focused = document.activeElement as HTMLElement | null;
  document.body.appendChild(field);
  try {
    field.focus();
    field.select();
    if (!document.execCommand("copy")) {
      throw new Error("Copying is not possible.");
    }
  } finally {
    field.remove();
    focused?.focus();
  }
}

/** Puts `text` on the clipboard; rejects if neither the clipboard API nor the selection fallback works. */
export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    copyWithSelection(text);
  }
}

/**
 * `copy(text)` puts the text on the clipboard and resolves to whether it worked; `copied` is true for `resetMs` afterwards
 * (for a "Copied" label on the button).
 */
export function useCopyToClipboard(resetMs = 1500): {
  copied: boolean;
  copy: (text: string) => Promise<boolean>;
} {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      window.clearTimeout(timer.current);
      try {
        await copyText(text);
      } catch {
        setCopied(false);
        return false;
      }
      setCopied(true);
      timer.current = window.setTimeout(() => setCopied(false), resetMs);
      return true;
    },
    [resetMs],
  );
  return { copied, copy };
}
