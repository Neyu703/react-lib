import { useEffect, useRef, type CSSProperties } from "react";

import { classes, reducedMotion } from "../motion.js";

export type ScrollWordsProps = {
  text: string;
  /** `light`: words brighten as the block scrolls through. `float`: they also rise into place. */
  variant?: "light" | "float";
  className?: string;
};

/** Text that uncovers word by word with the scroll position, forwards and backwards. */
export function ScrollWords({ text, variant = "light", className }: ScrollWordsProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const element = ref.current!;
    const update = (): void => {
      const box = element.getBoundingClientRect();
      const view = window.innerHeight;
      // 0 when the top enters at the lower edge, 1 once the block reaches the upper third
      const progress = reducedMotion() ? 1 : Math.min(1, Math.max(0, (view - box.top) / (view * 0.65)));
      element.style.setProperty("--fx-progress", progress.toFixed(3));
    };
    update();
    document.addEventListener("scroll", update, { capture: true, passive: true });
    window.addEventListener("resize", update);
    return () => {
      document.removeEventListener("scroll", update, { capture: true });
      window.removeEventListener("resize", update);
    };
  }, []);
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <p ref={ref} className={classes("fx-scroll-words", `fx-${variant}`, className)} style={{ "--fx-count": words.length } as CSSProperties}>
      <span className="fx-sr">{text}</span>
      <span aria-hidden="true">
        {words.map((word, at) => (
          <span key={at} style={{ "--fx-at": at } as CSSProperties}>
            {word}{" "}
          </span>
        ))}
      </span>
    </p>
  );
}
