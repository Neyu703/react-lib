import { type ComponentPropsWithoutRef, type CSSProperties, useId, useLayoutEffect, useRef, useState } from "react";
import { glassMap } from "./glassMap.js";

export type GlassSurfaceProps = ComponentPropsWithoutRef<"div"> & {
  /** Corner radius in px. */
  radius?: number;
  /** How strongly the rim bends the backdrop. */
  depth?: number;
};

/** Only Chromium applies an SVG filter to a backdrop; `userAgentData` exists there alone. */
const canRefract = (): boolean => "userAgentData" in navigator;

/** A pane of glass: frosted everywhere, and in Chromium its rim also bends what lies behind, like a lens. */
export function GlassSurface({ radius = 24, depth = 70, className, style, children, ...rest }: GlassSurfaceProps) {
  const ref = useRef<HTMLDivElement>(null);
  const id = `glass-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    if (!canRefract()) return undefined;
    const element = ref.current!;
    const measure = (): void => setSize({ width: element.offsetWidth, height: element.offsetHeight });
    measure();
    if (typeof ResizeObserver !== "function") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const lens: CSSProperties = size ? { backdropFilter: `url(#${id}) blur(3px) saturate(180%) brightness(1.08)` } : {};

  return (
    <div
      ref={ref}
      className={["glass", size ? "glass-lens" : "", className ?? ""].filter(Boolean).join(" ")}
      style={{ borderRadius: radius, ...lens, ...style }}
      {...rest}
    >
      {size ? (
        <svg className="glass-filter" width="0" height="0" aria-hidden="true">
          <filter id={id} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
            <feImage href={glassMap(size.width, size.height, radius)} width={size.width} height={size.height} result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={-depth} xChannelSelector="R" yChannelSelector="B" />
          </filter>
        </svg>
      ) : null}
      {children}
    </div>
  );
}
