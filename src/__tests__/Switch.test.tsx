import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Switch } from "../index.js";

describe("Switch", () => {
  it("is a labelled switch that reports the new state and shows its hint", async () => {
    const onChange = vi.fn();
    render(
      <Switch
        id="demo"
        checked={false}
        onChange={onChange}
        title="Hinweis"
      >
        Ehemalige
      </Switch>,
    );
    const toggle = screen.getByRole("switch", { name: "Ehemalige" });
    expect(toggle).not.toBeChecked();
    expect(toggle).toHaveAttribute("id", "demo");
    expect(screen.getByTitle("Hinweis")).toBeInTheDocument();
    await userEvent.click(toggle);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("shows the state it is given", () => {
    render(
      <Switch
        checked
        onChange={() => undefined}
      >
        An
      </Switch>,
    );
    expect(screen.getByRole("switch", { name: "An" })).toBeChecked();
  });
});
