import { describe, expect, it } from "vitest";
import { durationText, formatDuration, GERMAN_DURATION_UNITS } from "../shared/format.js";

describe("formatDuration", () => {
  it("shows milliseconds below a second and seconds with one decimal from there", () => {
    expect(formatDuration(850)).toBe("850 ms");
    expect(formatDuration(1000)).toBe("1.0 s");
    expect(formatDuration(1550)).toBe("1.6 s");
  });
});

describe("durationText", () => {
  it("starts at the first non-zero unit and always ends with seconds", () => {
    expect(durationText(5)).toBe("5 s");
    expect(durationText(65)).toBe("1 min 5 s");
    expect(durationText(3600)).toBe("1 h 0 min 0 s");
    expect(durationText(2 * 86400 + 3 * 3600 + 4 * 60 + 5)).toBe("2 d 3 h 4 min 5 s");
  });

  it("clamps negative input to zero and floors fractions", () => {
    expect(durationText(-4)).toBe("0 s");
    expect(durationText(59.9)).toBe("59 s");
  });

  it("takes the unit words from the caller", () => {
    const units = { day: "Tage", hour: "Std", minute: "Min", second: "Sek" };
    expect(durationText(86400 + 61, units)).toBe("1 Tage 0 Std 1 Min 1 Sek");
    expect(GERMAN_DURATION_UNITS.second).toBe("s");
  });
});
