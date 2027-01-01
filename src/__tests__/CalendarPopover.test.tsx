import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { CalendarPopover } from "../web/inputs/CalendarPopover.js";

const MONTHS = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];
const pad = (number: number): string => String(number).padStart(2, "0");
const now = new Date();
const todayIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

type Props = Partial<Parameters<typeof CalendarPopover>[0]>;
const setup = (props: Props = {}) => {
  const onPick = vi.fn<(iso: string) => void>();
  render(
    <CalendarPopover
      popoverRef={createRef<HTMLDivElement>()}
      position={{ top: 1, left: 2 }}
      value=""
      label="Datum wählen"
      onPick={onPick}
      {...props}
    />,
  );
  return { onPick };
};
const days = (): HTMLElement[] =>
  Array.from(document.querySelectorAll<HTMLElement>(".calendar-day"));
const selectedDays = (): string[] =>
  days()
    .filter((day) => day.classList.contains("selected"))
    .map((day) => day.textContent ?? "");

describe("CalendarPopover", () => {
  it("shows the month of the value, marks only that day and reports a picked day", async () => {
    const { onPick } = setup({ value: "2026-03-10" });
    expect(screen.getByRole("dialog", { name: "Datum wählen" })).toHaveStyle({
      top: "1px",
      left: "2px",
    });
    expect(screen.getByText("März 2026")).toBeInTheDocument();
    expect(days()).toHaveLength(31);
    expect(selectedDays()).toEqual(["10"]);
    await userEvent.click(days()[11]);
    expect(onPick).toHaveBeenCalledWith("2026-03-12");
  });

  it("starts on the current month without a value and marks today", () => {
    setup();
    expect(screen.getByText(`${MONTHS[now.getMonth()]} ${now.getFullYear()}`)).toBeInTheDocument();
    expect(selectedDays()).toEqual([]);
    expect(document.querySelectorAll(".calendar-day.today")).toHaveLength(1);
  });

  it("navigates months and wraps over the year boundary", async () => {
    setup({ value: "2026-01-15" });
    await userEvent.click(screen.getByRole("button", { name: "Vorheriger Monat" }));
    expect(screen.getByText("Dezember 2025")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Nächster Monat" }));
    await userEvent.click(screen.getByRole("button", { name: "Nächster Monat" }));
    expect(screen.getByText("Februar 2026")).toBeInTheDocument();
    expect(selectedDays()).toEqual([]);
  });

  it("weekly: marks the whole ISO week of the value", () => {
    setup({ value: "2026-03-11", weekly: true });
    expect(selectedDays()).toEqual(["9", "10", "11", "12", "13", "14", "15"]);
  });

  it("weekly: a week spanning two months is marked in the shown month only", () => {
    setup({ value: "2026-04-01", weekly: true }); // week 30.03.-05.04.
    expect(selectedDays()).toEqual(["1", "2", "3", "4", "5"]);
  });

  it("weekly without a value marks nothing", () => {
    setup({ weekly: true });
    expect(selectedDays()).toEqual([]);
  });

  it("disables days before min", () => {
    setup({ value: "2026-03-10", min: "2026-03-05" });
    expect(
      days()
        .filter((day) => (day as HTMLButtonElement).disabled)
        .map((day) => day.textContent),
    ).toEqual(["1", "2", "3", "4"]);
  });

  it("an empty min disables nothing", () => {
    setup({ value: "2026-03-10", min: "" });
    expect(days().some((day) => (day as HTMLButtonElement).disabled)).toBe(false);
  });

  it("'Heute' picks today and 'Löschen' clears", async () => {
    const { onPick } = setup({ value: "2026-03-10" });
    await userEvent.click(screen.getByRole("button", { name: "Heute" }));
    expect(onPick).toHaveBeenLastCalledWith(todayIso);
    await userEvent.click(screen.getByRole("button", { name: "Löschen" }));
    expect(onPick).toHaveBeenLastCalledWith("");
  });

  it("required hides 'Löschen'", () => {
    setup({ required: true });
    expect(screen.queryByRole("button", { name: "Löschen" })).toBeNull();
  });

  it("weekly labels the today button 'Diese Woche'", async () => {
    const { onPick } = setup({ weekly: true });
    await userEvent.click(screen.getByRole("button", { name: "Diese Woche" }));
    expect(onPick).toHaveBeenCalledWith(todayIso);
    expect(screen.queryByRole("button", { name: "Heute" })).toBeNull();
  });

  it("disables the today button when min lies in the future", () => {
    setup({ min: "2999-01-01" });
    expect(screen.getByRole("button", { name: "Heute" })).toBeDisabled();
  });
});

describe("CalendarPopover keyboard", () => {
  const focused = (): string => `${document.activeElement?.textContent} ${screen.getByText(/^[A-Za-zä]+ \d{4}$/).textContent}`;
  const press = (key: string, extra: object = {}): void => {
    fireEvent.keyDown(document.activeElement as Element, { key, ...extra });
  };

  it("has one tab stop on the selected day and moves the focus there when it opens", () => {
    setup({ value: "2026-03-10" });
    const stops = days().filter((day) => day.tabIndex === 0);
    expect(stops.map((day) => day.textContent)).toEqual(["10"]);
    expect(document.activeElement).toBe(stops[0]);
  });

  it("describes each day for screen readers without changing its name", () => {
    setup({ value: "2026-03-07" });
    const seventh = days()[6] as HTMLElement;
    expect(seventh).toHaveAttribute("aria-description", "Samstag, 7. März 2026");
    expect(seventh).toHaveAccessibleName("7");
    expect(seventh).toHaveAttribute("aria-pressed", "true");
    expect(days()[7]).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("März 2026")).toHaveAttribute("aria-live", "polite");
  });

  it("marks today with aria-current", () => {
    setup();
    expect(document.querySelectorAll('.calendar-day[aria-current="date"]')).toHaveLength(1);
    expect(document.querySelector(".calendar-day.today")).toHaveAttribute("aria-current", "date");
  });

  it("steps by day and week and follows into the neighbouring month", () => {
    setup({ value: "2026-02-27" });
    press("ArrowRight");
    expect(focused()).toBe("28 Februar 2026");
    press("ArrowRight");
    expect(focused()).toBe("1 März 2026");
    press("ArrowLeft");
    expect(focused()).toBe("28 Februar 2026");
    press("ArrowDown");
    expect(focused()).toBe("7 März 2026");
    press("ArrowUp");
    expect(focused()).toBe("28 Februar 2026");
  });

  it("knows the 29th of February in a leap year", () => {
    setup({ value: "2028-02-28" });
    press("ArrowRight");
    expect(focused()).toBe("29 Februar 2028");
    press("ArrowRight");
    expect(focused()).toBe("1 März 2028");
  });

  it("jumps to Monday and Sunday of the week with Home and End", () => {
    setup({ value: "2026-03-11" });
    press("Home");
    expect(focused()).toBe("9 März 2026");
    press("End");
    expect(focused()).toBe("15 März 2026");
  });

  it("changes the month with PageUp and PageDown and the year with Shift, keeping the day or using the last one", () => {
    setup({ value: "2026-01-31" });
    press("PageDown");
    expect(focused()).toBe("28 Februar 2026");
    press("PageUp");
    expect(focused()).toBe("28 Januar 2026");
    press("PageDown", { shiftKey: true });
    expect(focused()).toBe("28 Januar 2027");
    press("PageUp", { shiftKey: true });
    expect(focused()).toBe("28 Januar 2026");
  });

  it("does not leave the first pickable day and skips the disabled ones before the minimum", () => {
    setup({ value: "2026-03-10", min: "2026-03-08" });
    press("ArrowLeft");
    press("ArrowLeft");
    press("ArrowLeft");
    expect(focused()).toBe("8 März 2026");
    press("ArrowUp");
    expect(focused()).toBe("8 März 2026");
    press("PageUp");
    expect(focused()).toBe("8 März 2026");
    expect(days().filter((day) => day.tabIndex === 0)).toHaveLength(1);
  });

  it("starts on the month of the minimum when no day of an earlier month can be picked", () => {
    setup({ value: "2026-01-10", min: "2026-03-08" });
    expect(screen.getByText("März 2026")).toBeInTheDocument();
    expect(days().filter((day) => day.tabIndex === 0).map((day) => day.textContent)).toEqual(["8"]);
  });

  it("moves the tab stop with the month buttons and leaves the focus on the button", async () => {
    setup({ value: "2026-03-31" });
    const next = screen.getByRole("button", { name: "Nächster Monat" });
    await userEvent.click(next);
    expect(screen.getByText("April 2026")).toBeInTheDocument();
    expect(days().filter((day) => day.tabIndex === 0).map((day) => day.textContent)).toEqual(["30"]);
    expect(document.activeElement).toBe(next);
  });

  it("picks the focused day with Enter and ignores other keys", async () => {
    const { onPick } = setup({ value: "2026-03-10" });
    press("ArrowRight");
    expect(fireEvent.keyDown(document.activeElement as Element, { key: "a" })).toBe(true);
    expect(onPick).not.toHaveBeenCalled();
    await userEvent.keyboard("{Enter}");
    expect(onPick).toHaveBeenCalledExactlyOnceWith("2026-03-11");
  });

  it("also moves by day in the weekly mode", () => {
    setup({ value: "2026-03-10", weekly: true });
    press("ArrowRight");
    expect(focused()).toBe("11 März 2026");
    expect(selectedDays()).toHaveLength(7);
  });
});
