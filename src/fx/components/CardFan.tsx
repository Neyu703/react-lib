import { type CSSProperties, useRef, useState } from "react";

import { classes, useInView } from "../motion.js";
import type { StackCard } from "./CardStack.js";

export type CardFanProps = {
  label: string;
  cards: readonly StackCard[];
  onSelect?: (id: string) => void;
  /** Degrees between two neighbours. */
  spread?: number;
  className?: string;
};

/** A hand of cards that bounces in. The one under the pointer or with focus stands up, the others make room. */
export function CardFan({ label, cards, onSelect, spread = 8, className }: CardFanProps) {
  const [active, setActive] = useState<number>();
  const list = useRef<HTMLUListElement>(null);
  const seen = useInView(list);
  const middle = (cards.length - 1) / 2;
  return (
    <ul ref={list} className={classes("fx-fan", seen && "fx-in", className)} aria-label={label}>
      {cards.map((card, at) => (
        <li
          key={card.id}
          style={
            {
              "--fx-at": at - middle,
              "--fx-turn": at === active ? "0deg" : `${(at - middle) * spread}deg`,
              "--fx-push": active === undefined || at === active ? 0 : Math.sign(at - active),
              "--fx-delay": `${at * 60}ms`,
            } as CSSProperties
          }
          data-active={at === active || undefined}
        >
          <button
            type="button"
            className="fx-plain"
            aria-label={card.label}
            onPointerEnter={() => setActive(at)}
            onPointerLeave={() => setActive(undefined)}
            onFocus={() => setActive(at)}
            onBlur={() => setActive(undefined)}
            onClick={() => onSelect?.(card.id)}
          >
            {card.content}
          </button>
        </li>
      ))}
    </ul>
  );
}
