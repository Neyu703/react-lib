import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { areaHue, ChangelogDialog, type ChangelogData } from "../../../modules/updater/ChangelogDialog.js";
import { configureReactLib } from "../../../core/index.js";
import { renderWithLibStore } from "../../../testing/index.js";

const data: ChangelogData = {
  hidden: false,
  entries: [
    { group: "Schichten", date: "02.02.2026", title: "", text: "Nur Text ohne Link." },
    {
      group: "Plan",
      date: "02.02.2026",
      title: "Planung",
      text: "Siehe {plan|Planner} und {team|Team}!",
    },
    { group: "Personen", date: "01.01.2026", title: "", text: "Mehr im {plan|Plan}." },
    { group: "Personen", date: "01.12.2025", title: "", text: "Erster" },
  ],
};

const open = (changelog: ChangelogData = data) => {
  const onClose = vi.fn();
  const openTab = vi.fn();
  configureReactLib({ openTab });
  renderWithLibStore(
    <ChangelogDialog
      data={changelog}
      onClose={onClose}
    />,
  );
  return { onClose, openTab };
};

describe("ChangelogDialog", () => {
  it("asks for the first focus on the close button, not on the InfoTip in the title", () => {
    open();
    expect(document.querySelector('button[type="submit"]')).toHaveAttribute("autofocus");
  });

  it("groups entries by date and opens only the newest day", () => {
    open();
    const days = [...document.querySelectorAll<HTMLDetailsElement>("details.changelog-day")];
    expect(days.map((day) => day.querySelector(".changelog-date")?.textContent)).toEqual([
      "02.02.2026",
      "01.01.2026",
      "01.12.2025",
    ]);
    expect(days.map((day) => day.querySelector(".changelog-count")?.textContent)).toEqual([
      "2",
      "1",
      "1",
    ]);
    expect(days.map((day) => day.open)).toEqual([true, false, false]);
  });

  it("renders each entry as a card with its area chip and optional title", () => {
    open();
    const cards = [...document.querySelectorAll(".changelog-card")];
    expect(cards.map((card) => card.querySelector(".changelog-area")?.textContent)).toEqual([
      "Schichten",
      "Plan",
      "Personen",
      "Personen",
    ]);
    expect(cards.map((card) => card.querySelector("h3")?.textContent ?? null)).toEqual([
      null,
      "Planung",
      null,
      null,
    ]);
  });

  it("renders lines starting with a dash as a bullet list and others as paragraphs", () => {
    open({
      hidden: false,
      entries: [
        {
          group: "Plan",
          date: "03.03.2026",
          title: "Liste",
          text: "Einleitung\n- Erstens mit {plan|Plan}\n- Zweitens\n\nSchluss",
        },
      ],
    });
    const card = document.querySelector(".changelog-card") as HTMLElement;
    expect([...card.querySelectorAll("p")].map((paragraph) => paragraph.textContent)).toEqual([
      "Einleitung",
      "Schluss",
    ]);
    expect([...card.querySelectorAll("li")].map((item) => item.textContent)).toEqual([
      "Erstens mit Plan",
      "Zweitens",
    ]);
    expect(card.querySelectorAll("ul")).toHaveLength(1);
    expect(card.querySelector("li a.tab-link")).toHaveTextContent("Plan");
  });

  it("gives the same area the same chip colour", () => {
    open();
    const chips = [...document.querySelectorAll<HTMLElement>(".changelog-area")];
    const hue = (chip: HTMLElement) => chip.style.getPropertyValue("--area-hue");
    expect(hue(chips[2] as HTMLElement)).toBe(hue(chips[3] as HTMLElement));
    expect(hue(chips[0] as HTMLElement)).toBe(String(areaHue("Schichten")));
    expect(areaHue("Schichten")).not.toBe(areaHue("Plan"));
    expect(areaHue("")).toBe(0);
  });

  it("turns {tab|Label} into links that close the dialog and open the tab", () => {
    const { onClose, openTab } = open();
    const links = document.querySelectorAll("a.tab-link");
    expect([...links].map((link) => link.textContent)).toEqual(["Planner", "Team", "Plan"]);
    expect((links[1] as HTMLElement).dataset.tab).toBe("team");
    fireEvent.click(links[0] as HTMLElement);
    expect(openTab).toHaveBeenLastCalledWith("plan");
    expect(onClose).toHaveBeenLastCalledWith(false);
    fireEvent.click(links[2] as HTMLElement);
    expect(openTab).toHaveBeenLastCalledWith("plan");
    expect(openTab).toHaveBeenCalledTimes(2);
  });

  it("keeps plain text without links as it is", () => {
    open();
    expect(screen.getByText("Nur Text ohne Link.")).toBeInTheDocument();
    expect(screen.getByText(/Siehe/)).toHaveTextContent("Siehe Planner und Team!");
  });

  it("passes the hide choice on when submitted", () => {
    const { onClose } = open();
    fireEvent.click(screen.getByLabelText("Nicht nochmal anzeigen"));
    fireEvent.submit(document.getElementById("changelog-form") as HTMLElement);
    expect(onClose).toHaveBeenCalledWith(true);
  });

  it("starts with the stored hide choice and passes it on from links and the close button", () => {
    const { onClose, openTab } = open({ ...data, hidden: true });
    expect(screen.getByLabelText("Nicht nochmal anzeigen")).toBeChecked();
    fireEvent.click(document.querySelector("a.tab-link") as HTMLElement);
    expect(onClose).toHaveBeenLastCalledWith(true);
    expect(openTab).toHaveBeenCalledWith("plan");
    fireEvent.click(document.querySelector(".dialog-close") as HTMLElement);
    expect(onClose).toHaveBeenLastCalledWith(true);
  });

  it("copes with an empty list", () => {
    open({ hidden: false, entries: [] });
    expect(document.querySelectorAll("details")).toHaveLength(0);
    expect(document.getElementById("changelog-entries")).toBeEmptyDOMElement();
  });
});
