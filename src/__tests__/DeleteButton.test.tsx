import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DeleteButton } from "../index.js";

describe("DeleteButton", () => {
  const setup = () => {
    const onDelete = vi.fn();
    render(
      <>
        <DeleteButton
          label="Entfernen"
          onDelete={onDelete}
        />
        <button>elsewhere</button>
      </>,
    );
    return onDelete;
  };

  it("deletes only on the second click", async () => {
    const onDelete = setup();
    await userEvent.click(screen.getByRole("button", { name: "Entfernen" }));
    expect(onDelete).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Löschen?" }));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Entfernen" })).toBeInTheDocument();
  });

  it("takes the question back when the button is left", async () => {
    const onDelete = setup();
    await userEvent.click(screen.getByRole("button", { name: "Entfernen" }));
    await userEvent.click(screen.getByRole("button", { name: "elsewhere" }));
    expect(screen.queryByRole("button", { name: "Löschen?" })).toBeNull();
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("takes the question back when the pointer leaves", async () => {
    const onDelete = setup();
    await userEvent.click(screen.getByRole("button", { name: "Entfernen" }));
    await userEvent.unhover(screen.getByRole("button", { name: "Löschen?" }));
    expect(screen.queryByRole("button", { name: "Löschen?" })).toBeNull();
    expect(onDelete).not.toHaveBeenCalled();
  });
});
