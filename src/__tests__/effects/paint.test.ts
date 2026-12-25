import { describe, expect, it } from "vitest";
import { isMarkPattern, overlay, paint } from "../../effects/paint.js";
import { MODIFIER_EFFECTS, RARITY_TIERS, shades } from "../../effects/presets.js";
import { toneMap, type PixelGrid } from "../../effects/tones.js";
import type { EffectLook, EffectShape, MarkPattern } from "../../effects/types.js";

// a filled square with a see-through border, a darker half and one hole
const grid: PixelGrid = Array.from({ length: 32 }, (_row, y) =>
  Array.from({ length: 32 }, (_cell, x) =>
    x === 0 || y === 0 || x === 31 || y === 31 || (x === 9 && y === 9) ? null : x < 16 ? "#202020" : "#e0e0e0",
  ),
);
const tones = toneMap(grid);

const frames = (look: EffectLook): Uint8ClampedArray[] =>
  Array.from({ length: 8 }, (_frame, frame) => {
    const target = new Uint8ClampedArray(tones.data.length);
    paint(tones, look, frame, target);
    return target;
  });

describe("toneMap", () => {
  it("marks outline and inner lines and keeps see-through pixels empty", () => {
    const edge = (x: number, y: number) => tones.data[(y * 32 + x) * 4 + 1];
    expect(edge(1, 5)).toBe(2);
    expect(edge(15, 5)).toBe(1);
    expect(edge(5, 5)).toBe(0);
    expect(tones.data[3]).toBe(0);
  });

  it("copes with an empty grid and a single colour", () => {
    expect(toneMap([]).data).toHaveLength(0);
    expect(toneMap([["#808080"]]).data[0]).toBe(0);
  });
});

describe("paint", () => {
  it.each([...RARITY_TIERS, ...MODIFIER_EFFECTS])("$name fills the figure in all frames", (preset) => {
    frames(preset).forEach((target) => {
      expect(target[3]).toBe(0);
      expect(target.some((value) => value > 0)).toBe(true);
    });
  });

  it("works without accents and takes own ones", () => {
    const look: EffectLook = { pattern: "rays", colours: shades("#336699") };
    const rimAt = (32 + 1) * 4;
    expect([...frames(look)[0]!.slice(rimAt, rimAt + 3)]).toEqual([120, 40, 0]);
    const own = frames({ ...look, accents: ["#ff0000", "#00ff00"] })[0]!;
    expect([...own.slice(rimAt, rimAt + 3)]).toEqual([255, 0, 0]);
  });

  it("paints black instead of failing without stops", () => {
    const target = frames({ pattern: "plain", colours: [] })[0]!;
    expect([...target.slice((32 + 1) * 4, (32 + 2) * 4)]).toEqual([0, 0, 0, 255]);
  });

  it.each<EffectShape>(["bars", "slants", "dots", "chevrons", "checks"])("adds the shape %s", (shape) => {
    const plain: EffectLook = { pattern: "plain", colours: shades("#336699") };
    expect(frames({ ...plain, shape })[0]).not.toEqual(frames(plain)[0]);
  });

  it("overlays only the marks", () => {
    MODIFIER_EFFECTS.forEach((preset) => {
      const pattern = preset.pattern as MarkPattern;
      expect(isMarkPattern(pattern)).toBe(true);
      const hit = Array.from({ length: 8 }, (_frame, frame) => {
        const target = new Uint8ClampedArray(tones.data.length);
        overlay(tones, { ...preset, pattern }, frame, target);
        return target.filter((value, index) => index % 4 === 3 && value === 255).length;
      });
      expect(Math.max(...hit)).toBeGreaterThan(0);
      expect(Math.max(...hit)).toBeLessThan(30 * 30);
    });
    expect(isMarkPattern("plain")).toBe(false);
  });
});
