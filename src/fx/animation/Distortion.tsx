import { useEffect, useRef, useState, type ReactNode } from "react";

import { createDistortion } from "./distortionRenderer.js";
import type { DistortionVariant } from "./distortionShaders.js";
import { classes, reducedMotion } from "../motion.js";

export type DistortionProps = {
  /**
   * `ripple` waves and `mesh` rubber for a picture, `metal` pours liquid metal into its shape
   * (use a picture with transparency). `laser`, `strands` and `orb` need none.
   */
  variant?: DistortionVariant;
  /** Address of the picture; from another origin it needs CORS. */
  image?: string;
  /** Accessible name. Without one the box is decoration. */
  label?: string;
  children?: ReactNode;
  className?: string;
};

type State = "loading" | "ready" | "failed";

/** A live WebGL surface. Without WebGL2 the plain picture stands there. */
export function Distortion({ variant = "ripple", image, label, children, className }: DistortionProps) {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>("loading");
  const needsImage = variant === "ripple" || variant === "mesh" || variant === "metal";

  useEffect(() => {
    // a new canvas per run: a released WebGL context cannot be taken again
    const canvas = document.createElement("canvas");
    let surface: ReturnType<typeof createDistortion> = null;
    let gone = false;
    const start = (picture: HTMLImageElement | null): void => {
      if (gone) return;
      host.current!.prepend(canvas);
      surface = createDistortion(canvas, variant, picture, reducedMotion());
      if (!surface) canvas.remove();
      setState(surface ? "ready" : "failed");
    };
    setState("loading");
    if (needsImage && image) {
      const picture = new Image();
      picture.crossOrigin = "anonymous";
      picture.onload = () => start(picture);
      picture.onerror = () => !gone && setState("failed");
      picture.src = image;
    } else if (needsImage) {
      setState("failed");
    } else {
      start(null);
    }
    return () => {
      gone = true;
      surface?.destroy();
      canvas.remove();
    };
  }, [variant, image, needsImage]);

  return (
    <div
      ref={host}
      className={classes("fx-distortion", `fx-distortion-${variant}`, `fx-${state}`, className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label || children ? undefined : true}
      aria-busy={state === "loading" || undefined}
    >
      {state === "failed" && needsImage && image && <img src={image} alt="" />}
      {children}
    </div>
  );
}
