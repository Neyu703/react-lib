import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from "react";

import { classes } from "../motion.js";

export type WarmTooltipProps = {
  content: ReactNode;
  /** The element the tip describes; it has to take focus. */
  children: ReactElement<{ "aria-describedby"?: string }>;
  side?: "top" | "bottom";
  delayMs?: number;
  className?: string;
};

/** After a tip closed, the next one within this time opens at once. */
export const WARM_MS = 400;
let warmUntil = 0;

/** A tooltip that waits before it shows, but answers at once while you move from one button to the next. */
export function WarmTooltip({ content, children, side = "top", delayMs = 500, className }: WarmTooltipProps) {
  const id = useId();
  const [shown, setShown] = useState<"slow" | "warm" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const open = (): void => {
    clearTimeout(timer.current);
    if (performance.now() < warmUntil) setShown("warm");
    else timer.current = setTimeout(() => setShown("slow"), delayMs);
  };
  const close = (): void => {
    clearTimeout(timer.current);
    if (shown) warmUntil = performance.now() + WARM_MS;
    setShown(null);
  };

  return (
    <span
      className={classes("fx-tip", className)}
      data-side={side}
      onPointerEnter={(event) => event.pointerType === "mouse" && open()}
      onPointerLeave={close}
      onPointerDown={close}
      onFocus={(event) => event.target.matches(":focus-visible") && open()}
      onBlur={close}
      onKeyDown={(event) => event.key === "Escape" && close()}
    >
      {cloneElement(children, { "aria-describedby": shown ? id : undefined })}
      {shown ? (
        <span role="tooltip" id={id} data-speed={shown}>
          {content}
        </span>
      ) : null}
    </span>
  );
}
