/** Width of the rim that bends what lies behind, in px. */
export const GLASS_RIM = 18;

/** The displacement map of a lens as an SVG data URI: red bends sideways, blue up and down, and the grey middle
 *  (no displacement) leaves only a rim that refracts. */
export function glassMap(width: number, height: number, radius: number): string {
  const rim = Math.min(GLASS_RIM, width / 4, height / 4);
  const full = `width="${width}" height="${height}" rx="${radius}"`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
    `<linearGradient id="x" x1="1" x2="0"><stop stop-color="#000"/><stop offset="1" stop-color="red"/></linearGradient>` +
    `<linearGradient id="y" x2="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="blue"/></linearGradient>` +
    `<rect width="${width}" height="${height}" fill="#000"/>` +
    `<rect ${full} fill="url(#x)"/>` +
    `<rect ${full} fill="url(#y)" style="mix-blend-mode:difference"/>` +
    `<rect x="${rim}" y="${rim}" width="${width - 2 * rim}" height="${height - 2 * rim}" rx="${radius}" fill="rgb(128,128,128)" fill-opacity="0.94" style="filter:blur(${rim / 2}px)"/>` +
    `</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
