const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const Glyph = ({ path, className }: { path: string; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" {...stroke}>
    <path d={path} pathLength={1} />
  </svg>
);

export const Arrow = () => <Glyph path="M5 12h14M13 6l6 6-6 6" />;
export const Check = () => <Glyph className="fx-draw" path="M4.5 12.5l5 5 10-11" />;
export const Cross = () => <Glyph className="fx-draw" path="M7 7l10 10M17 7L7 17" />;
export const Plane = () => <Glyph path="M21 3L3 10.5l7 3.5 3.5 7zM10 14l11-11" />;
export const Eye = () => <Glyph path="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />;
export const EyeOff = () => <Glyph path="M4 4l16 16M9.9 5.7A9 9 0 0 1 12 5.5c6 0 9.5 6.500 9.5 6.500a17 17 0 0 1-2.700 3.300M6.300 7.800C3.900 9.600 2.500 12 2.500 12s3.500 6.500 9.500 6.500a9 9 0 0 0 3.500-.700" />;
export const Turn = () => <Glyph path="M20 11a8 8 0 1 0-2.300 6.300M20 5v6h-6" />;
export const Heart = () => <Glyph path="M12 20s-8-4.800-8-10.700C4 6.400 6.100 4.500 8.400 4.500c1.600 0 2.900.9 3.600 2.200.7-1.300 2-2.200 3.600-2.200C17.900 4.500 20 6.400 20 9.300 20 15.200 12 20 12 20z" />;
export const Bell = () => <Glyph path="M18 9a6 6 0 0 0-12 0c0 6-2.500 7.500-2.500 7.500h17S18 15 18 9M10 20a2.200 2.200 0 0 0 4 0" />;
export const Star = () => <Glyph path="M12 3.500l2.600 5.300 5.900.9-4.300 4.100 1 5.800L12 16.900l-5.200 2.700 1-5.800-4.300-4.100 5.900-.9z" />;
export const Chevron = () => <Glyph path="M9 6l6 6-6 6" />;
export const Mic = () => <Glyph path="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21" />;
export const Play = () => <Glyph path="M8 5.5v13l10-6.5z" />;
export const Pause = () => <Glyph path="M9 5v14M15 5v14" />;
