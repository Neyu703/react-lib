import { useId, type CSSProperties, type ReactNode } from "react";

import { ElectricFilter } from "./BorderBeam.js";
import { classes } from "../motion.js";

export type NeonMarkProps = {
  /** A logo, icon or word. SVGs that paint with `currentColor` take the accent colour. */
  children: ReactNode;
  variant?: "neon" | "electric";
  className?: string;
};

/** Lets a mark light up like a neon sign, or crackle like a live wire. */
export function NeonMark({ children, variant = "neon", className }: NeonMarkProps) {
  const id = useId().replaceAll(":", "");
  const electric = variant === "electric";
  return (
    <span className={classes("fx-neonmark", `fx-neonmark-${variant}`, className)}>
      {electric && <ElectricFilter id={id} duration={3} scale={6} />}
      <span style={electric ? ({ "--fx-filter": `url(#${id})` } as CSSProperties) : undefined}>{children}</span>
    </span>
  );
}
