import type { CSSProperties } from "react";

import { classes } from "../motion.js";

export type EdgeBlurProps = {
  edge?: "top" | "bottom" | "left" | "right";
  /** Depth of the blurred strip, any CSS length. */
  size?: string;
  /** Blur at the very edge in pixels. */
  strength?: number;
  className?: string;
};

const LAYERS = 5;

/**
 * A blur that grows towards one edge. Put it inside a positioned box, over content that scrolls
 * underneath. It takes no clicks.
 */
export function EdgeBlur({ edge = "bottom", size = "30%", strength = 12, className }: EdgeBlurProps) {
  return (
    <div
      className={classes("fx-edge-blur", `fx-edge-${edge}`, className)}
      aria-hidden="true"
      style={{ "--fx-size": size } as CSSProperties}
    >
      {Array.from({ length: LAYERS }, (_, at) => (
        <i
          key={at}
          style={
            {
              // each layer is twice as strong and reaches less far in
              "--fx-blur": `${strength / 2 ** (LAYERS - 1 - at)}px`,
              "--fx-start": `${(at / LAYERS) * 100}%`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
