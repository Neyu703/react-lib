import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BulkBar } from "../web/layout/BulkBar.js";
import { selectionState, toggleAllSelected, toggleSelected } from "../shared/selection.js";
import { SelectionCheckbox } from "../web/inputs/SelectionCheckbox.js";

describe("selection helpers", () => {
  it("describes the header checkbox and picks only listed rows", () => {
    expect(selectionState(["a", "b"], ["b", "x"])).toEqual({ checked: false, indeterminate: true, picked: ["b"] });
    expect(selectionState(["a"], ["a"])).toEqual({ checked: true, indeterminate: false, picked: ["a"] });
    expect(selectionState([], ["a"])).toEqual({ checked: false, indeterminate: false, picked: [] });
  });

  it("toggles one and all without touching hidden rows", () => {
    expect(toggleSelected(["a"], "b", true)).toEqual(["a", "b"]);
    expect(toggleSelected(["a", "b"], "a", false)).toEqual(["b"]);
    expect(toggleAllSelected(["x", "a"], ["a", "b"], true)).toEqual(["x", "a", "b"]);
    expect(toggleAllSelected(["x", "a"], ["a", "b"], false)).toEqual(["x"]);
  });
});

describe("SelectionCheckbox and BulkBar", () => {
  it("shows the indeterminate state and reports changes", () => {
    const onChange = vi.fn();
    render(<SelectionCheckbox label="Alle" checked={false} indeterminate onChange={onChange} />);
    const box = screen.getByRole<HTMLInputElement>("checkbox", { name: "Alle" });
    expect(box.indeterminate).toBe(true);
    fireEvent.click(box);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("shows actions only with a selection", () => {
    const onClear = vi.fn();
    const { rerender } = render(<BulkBar count={0} onClear={onClear}><button>Löschen</button></BulkBar>);
    expect(screen.getByRole("status")).toHaveTextContent("");
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<BulkBar count={2} onClear={onClear} className="x"><button>Löschen</button></BulkBar>);
    expect(screen.getByRole("status")).toHaveTextContent("2 ausgewählt");
    fireEvent.click(screen.getByRole("button", { name: "Auswahl aufheben" }));
    expect(onClear).toHaveBeenCalled();
  });
});
