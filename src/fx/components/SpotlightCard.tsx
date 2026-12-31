import type { HTMLAttributes, PointerEvent } from "react";

import { classes, reducedMotion } from "../motion.js";

export type CardEffect = "spotlight" | "border" | "holo" | "glare" | "pixel";

export type SpotlightCardProps = HTMLAttributes<HTMLDivElement> & {
  /** What happens under the pointer: a soft light, a lit rim, rainbow foil, a sheen or a pixel wave. */
  effect?: CardEffect;
  /** Degrees the card leans towards a mouse pointer. 0 keeps it flat. */
  tilt?: number;
};

/** Writes the pointer position into the element's variables: pixels for gradients, 0..1 for shifts. */
export function trackPointer(element: HTMLElement, clientX: number, clientY: number): { px: number; py: number } {
  const box = element.getBoundingClientRect();
  const x = clientX - box.left;
  const y = clientY - box.top;
  const px = x / (box.width || 1);
  const py = y / (box.height || 1);
  element.style.setProperty("--fx-x", `${x}px`);
  element.style.setProperty("--fx-y", `${y}px`);
  element.style.setProperty("--fx-px", String(px));
  element.style.setProperty("--fx-py", String(py));
  return { px, py };
}

/** A card that answers the pointer with light, optionally leaning towards it. */
export function SpotlightCard({
  effect = "spotlight",
  tilt = 0,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...rest
}: SpotlightCardProps) {
  const move = (event: PointerEvent<HTMLDivElement>): void => {
    onPointerMove?.(event);
    const card = event.currentTarget;
    const { px, py } = trackPointer(card, event.clientX, event.clientY);
    if (!tilt || event.pointerType !== "mouse" || reducedMotion()) return;
    card.style.setProperty("--fx-tilt-x", `${(0.5 - py) * tilt}deg`);
    card.style.setProperty("--fx-tilt-y", `${(px - 0.5) * tilt}deg`);
    card.dataset.tilting = "";
  };
  const leave = (event: PointerEvent<HTMLDivElement>): void => {
    onPointerLeave?.(event);
    const card = event.currentTarget;
    card.style.removeProperty("--fx-tilt-x");
    card.style.removeProperty("--fx-tilt-y");
    delete card.dataset.tilting;
  };
  return (
    <div
      {...rest}
      className={classes("fx-spotlight", effect !== "spotlight" && `fx-card-${effect}`, className)}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      {children}
    </div>
  );
}
