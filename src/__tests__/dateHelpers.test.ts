import { describe, expect, it } from "vitest";
import {
  firstOfMonth,
  firstOfQuarter,
  formatDate,
  formatShort,
  MONTH_NAMES,
  nextMonday,
  WEEKDAY_NAMES,
  WEEKDAY_SHORT,
  weeksBetween,
} from "../shared/dates.js";

describe("German date names", () => {
  it("lists months from January and weekdays from Sonntag, with Monday-first short labels", () => {
    expect(MONTH_NAMES).toHaveLength(12);
    expect(MONTH_NAMES[2]).toBe("März");
    expect(WEEKDAY_NAMES[0]).toBe("Sonntag");
    expect(WEEKDAY_SHORT).toEqual(["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]);
  });
});

describe("formatDate and formatShort", () => {
  it("formats an ISO date as day.month.year and as day.month.", () => {
    expect(formatDate("2026-11-05")).toBe("05.11.2026");
    expect(formatShort("2026-11-05")).toBe("05.11.");
  });
});

describe("nextMonday", () => {
  it("is the Monday after the week of the date, also for a Sunday", () => {
    expect(nextMonday("2026-11-04")).toBe("2026-11-09"); // Wednesday, week of 2 Nov
    expect(nextMonday("2026-11-08")).toBe("2026-11-09"); // Sunday closes the week of 2 Nov
  });
});

describe("weeksBetween", () => {
  it("counts whole weeks between two Mondays, negative when reversed", () => {
    expect(weeksBetween("2026-11-02", "2026-11-30")).toBe(4);
    expect(weeksBetween("2026-11-30", "2026-11-02")).toBe(-4);
    expect(weeksBetween("2026-11-02", "2026-11-02")).toBe(0);
  });
});

describe("firstOfMonth and firstOfQuarter", () => {
  it("moves to the first of the month, across year ends", () => {
    expect(firstOfMonth("2026-11-17", 0)).toBe("2026-11-01");
    expect(firstOfMonth("2026-11-17", 3)).toBe("2027-02-01");
    expect(firstOfMonth("2026-01-31", -1)).toBe("2025-12-01");
  });

  it("moves to the first day of the quarter", () => {
    expect(firstOfQuarter("2026-05-20", 0)).toBe("2026-04-01");
    expect(firstOfQuarter("2026-05-20", 1)).toBe("2026-07-01");
    expect(firstOfQuarter("2026-02-10", -1)).toBe("2025-10-01");
  });
});
