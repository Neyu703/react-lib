import { render, screen } from "@testing-library/react";
import { Dimensions } from "react-native";
import { afterEach, expect, it, vi } from "vitest";

import * as native from "../../native/index.js";

afterEach(() => vi.restoreAllMocks());

const parts = (
  <>
    <native.Button>Button text</native.Button>
    <native.ListRow label="Row" value="Value text" />
    <native.Select id="quality" label="Quality" value="a" onChange={vi.fn()} options={[["a", "Chosen text"]]} />
    <native.Segmented id="kind" label="Kind" value="a" onPick={vi.fn()} options={[["a", "Segment text"]]} />
  </>
);

it.each([
  [1, false],
  [1.15, false],
  [2, true],
])("lets short texts wrap once the system text is large: %s", (fontScale, canWrap) => {
  vi.spyOn(Dimensions, "get").mockReturnValue({ width: 375, height: 700, scale: 1, fontScale });
  render(parts);
  for (const text of ["Button text", "Value text", "Chosen text", "Segment text"]) {
    const clamp = getComputedStyle(screen.getByText(text)).getPropertyValue("-webkit-line-clamp");
    expect(clamp === "3").toBe(canWrap);
  }
  for (const text of ["Value text", "Chosen text"]) {
    expect(getComputedStyle(screen.getByText(text).parentElement!).flexDirection).toBe(canWrap ? "column" : "row");
  }
});
