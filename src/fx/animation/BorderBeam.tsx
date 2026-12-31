import { useId, type CSSProperties, type ReactNode } from "react";

import { classes, reducedMotion } from "../motion.js";

export type BorderBeamProps = {
  children: ReactNode;
  /** `beam`: a light runs round. `electric`: a crackling arc. `neon`: a glowing tube. */
  variant?: "beam" | "electric" | "neon";
  /** Seconds for one round, one crackle cycle or one breath. */
  duration?: number;
  /** Width of the lit border in pixels. */
  width?: number;
  className?: string;
};

/** A lit border around its content. Colour from `--fx-accent`. */
export function BorderBeam({ children, variant = "beam", duration = 4, width = 2, className }: BorderBeamProps) {
  const id = useId().replaceAll(":", "");
  const electric = variant === "electric";
  return (
    <div
      className={classes("fx-beam", `fx-beam-${variant}`, className)}
      style={{ "--fx-duration": `${duration}s`, "--fx-width": `${width}px` } as CSSProperties}
    >
      {children}
      {electric && (
        <>
          <ElectricFilter id={id} duration={duration} />
          <span className="fx-beam-arc" aria-hidden="true" style={{ filter: `url(#${id})` }} />
        </>
      )}
    </div>
  );
}

/** An SVG filter that shakes what it is applied to like a discharge. */
export function ElectricFilter({ id, duration, scale = 9 }: { id: string; duration: number; scale?: number }) {
  return (
    <svg className="fx-defs" aria-hidden="true" focusable="false">
      <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" result="noise">
          {!reducedMotion() && (
            <animate
              attributeName="seed"
              values="1;9;3;14;6;11;2;8"
              dur={`${duration / 4}s`}
              calcMode="discrete"
              repeatCount="indefinite"
            />
          )}
        </feTurbulence>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale={scale} />
      </filter>
    </svg>
  );
}
