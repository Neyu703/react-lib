import type { ReactNode } from "react";

export type CoverGlowProps = {
  /** The picture the glow is taken from: the cover itself or the poster of a video. */
  src: string;
  /** The cover or video. */
  children: ReactNode;
  className?: string;
};

/** A soft glow in the colours of a cover, taken from the picture itself. Only for covers and video. */
export function CoverGlow({ src, children, className }: CoverGlowProps) {
  return (
    <div className={["cover-glow", className ?? ""].filter(Boolean).join(" ")}>
      <img className="cover-glow-light" src={src} alt="" aria-hidden="true" />
      {children}
    </div>
  );
}
