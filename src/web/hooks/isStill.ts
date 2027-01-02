import { reducedMotion } from "../../effects/ticker.js";
import { motionMs } from "./useFlip.js";

/** Reduced motion, or the app has switched the motion off (without the lib tokens `--motion` is undefined). */
export const isStill = (): boolean =>
  reducedMotion() || (motionMs() === 0 && getComputedStyle(document.documentElement).getPropertyValue("--motion") !== "");
