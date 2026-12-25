import { useEffect, useRef, useState } from "react";
import { isMarkPattern, overlay, paint } from "./effects/paint.js";
import { readPixels } from "./effects/readPixels.js";
import { animate } from "./effects/ticker.js";
import { toneMap, type ToneMap } from "./effects/tones.js";
import type { EffectLook } from "./effects/types.js";

type Props = {
  /** One image, every effect is drawn from it at runtime. A foreign origin needs CORS. */
  src: string;
  /** Accessible name; empty for decoration. Name the effect here if it matters. */
  alt: string;
  /** Recolours the image, e.g. one of `RARITY_TIERS`. */
  look?: EffectLook;
  /** A mark pattern drawn over `look`, or alone, e.g. one of `MODIFIER_EFFECTS`. */
  modifier?: EffectLook;
  /** Longest side in pixels the effect is computed at; larger images are scaled down. */
  resolution?: number;
  className?: string;
};

/**
 * A pixel image with a rarity and a modifier effect. Shows the plain image while loading, without an
 * effect, or when its pixels cannot be read. Stands still with reduced motion or `data-motion="off"`.
 */
export function EffectImage({ src, alt, look, modifier, resolution = 128, className }: Props) {
  const [loaded, setLoaded] = useState<{ key: string; tones: ToneMap } | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wanted = Boolean(look ?? modifier);
  const key = `${resolution} ${src}`;
  const tones = wanted && loaded?.key === key ? loaded.tones : null;
  const classes = className ? `effect-image ${className}` : "effect-image";

  useEffect(() => {
    if (!wanted) return undefined;
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      const pixels = readPixels(image, resolution);
      if (pixels) setLoaded({ key, tones: toneMap(pixels) });
    };
    image.src = src;
    return () => {
      image.onload = null;
    };
  }, [wanted, key, src, resolution]);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!tones || !context) return undefined;
    const frameData = context.createImageData(tones.width, tones.height);
    // a modifier alone colours the figure itself, over a rarity it only adds its marks
    const base = (look ?? modifier) as EffectLook;
    return animate((frame) => {
      paint(tones, base, frame, frameData.data);
      if (look && modifier && isMarkPattern(modifier.pattern))
        overlay(tones, { ...modifier, pattern: modifier.pattern }, frame, frameData.data);
      context.putImageData(frameData, 0, 0);
    });
  }, [tones, look, modifier]);

  if (!tones) return <img className={classes} src={src} alt={alt} draggable={false} />;
  return (
    <canvas
      ref={canvas}
      className={classes}
      width={tones.width}
      height={tones.height}
      role={alt ? "img" : "presentation"}
      aria-label={alt || undefined}
    />
  );
}
