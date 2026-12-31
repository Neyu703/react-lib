import { type ButtonHTMLAttributes, useEffect, useRef } from "react";

import { classes, reducedMotion } from "../motion.js";

export type SpecularButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

/** A button whose rim catches the light from wherever the mouse is on the page. */
export function SpecularButton({ className, children, type = "button", ...rest }: SpecularButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (reducedMotion()) return undefined;
    const move = (event: globalThis.PointerEvent): void => {
      const button = ref.current!;
      const box = button.getBoundingClientRect();
      const dx = event.clientX - box.left - box.width / 2;
      const dy = event.clientY - box.top - box.height / 2;
      // CSS conic angles start at 12 o'clock and run clockwise
      button.style.setProperty("--fx-angle", `${(Math.atan2(dx, -dy) * 180) / Math.PI}deg`);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <button {...rest} ref={ref} type={type} className={classes("fx-specular", "fx-plain", className)}>
      {children}
    </button>
  );
}
