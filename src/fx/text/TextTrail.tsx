import { useRef, type PointerEvent, type ReactNode } from "react";

import { classes, reducedMotion } from "../motion.js";

export type TextTrailProps = {
  children: ReactNode;
  /** The word that is left behind. */
  text: string;
  /** Pixels the pointer travels between two copies. */
  spacing?: number;
  className?: string;
};

/** The pointer leaves copies of a word behind that drift off and fade. */
export function TextTrail({ children, text, spacing = 60, className }: TextTrailProps) {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef({ x: 0, y: 0 });
  const move = (event: PointerEvent<HTMLDivElement>): void => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (reducedMotion() || Math.hypot(x - last.current.x, y - last.current.y) < spacing) return;
    const angle = (Math.atan2(y - last.current.y, x - last.current.x) * 180) / Math.PI;
    last.current = { x, y };
    const copy = document.createElement("span");
    copy.className = "fx-trail-word";
    copy.setAttribute("aria-hidden", "true");
    copy.textContent = text;
    copy.style.cssText = `left:${x}px;top:${y}px;rotate:${Math.abs(angle) > 90 ? angle + 180 : angle}deg`;
    copy.addEventListener("animationend", () => copy.remove());
    ref.current!.appendChild(copy);
  };
  return (
    <div ref={ref} className={classes("fx-text-trail", className)} onPointerMove={move}>
      {children}
    </div>
  );
}
