import { useState, type MouseEvent, type ReactNode } from "react";

import { classes } from "../motion.js";
import { Turn } from "./icons.js";

export type FlipCardProps = {
  front: ReactNode;
  back: ReactNode;
  /** Controlled side; leave out to let the card keep it. */
  flipped?: boolean;
  onFlip?: (flipped: boolean) => void;
  /** Name of the corner button that turns the card. */
  label?: string;
  className?: string;
};

const INTERACTIVE = "a,button,input,select,textarea,label,summary,[role='button'],[tabindex]";

/** Two sides of a card. A press on the card or its corner button turns it; the hidden side is inert. */
export function FlipCard({ front, back, flipped, onFlip, label = "Karte umdrehen", className }: FlipCardProps) {
  const [own, setOwn] = useState(false);
  const shown = flipped ?? own;
  const flip = (): void => {
    setOwn(!shown);
    onFlip?.(!shown);
  };
  const press = (event: MouseEvent<HTMLDivElement>): void => {
    const hit = (event.target as Element).closest(INTERACTIVE);
    if (!hit && !window.getSelection()?.toString()) flip();
  };
  return (
    <div className={classes("fx-flipcard", className)} data-flipped={shown || undefined}>
      <div className="fx-flipcard-inner" onClick={press}>
        <div className="fx-flipcard-face" data-side="front" inert={shown}>
          {front}
        </div>
        <div className="fx-flipcard-face" data-side="back" inert={!shown}>
          {back}
        </div>
      </div>
      <button type="button" className="fx-flipcard-turn fx-plain" aria-pressed={shown} aria-label={label} title={label} onClick={flip}>
        <Turn />
      </button>
    </div>
  );
}
