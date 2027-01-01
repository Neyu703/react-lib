import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ActionBar } from "../web/layout/ActionBar.js";
import { Button } from "../web/buttons/Button.js";
import { Chip } from "../web/display/Chip.js";
import { ExternalLink } from "../web/buttons/ExternalLink.js";
import { ListGroup, ListRow, SwitchRow } from "../web/layout/List.js";
import { Notice } from "../modules/feedback/index.js";
import { SearchField } from "../web/inputs/SearchField.js";
import { Sheet } from "../web/overlays/Sheet.js";
import { UndoBar } from "../web/overlays/UndoBar.js";

describe("texts set by a prop", () => {
  it("names the clear button of a search field", () => {
    render(<SearchField id="s" label="Search" clearLabel="Clear" value="a" onChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Clear" })).toHaveAttribute("title", "Clear");
  });

  it("names the close button of a notice", () => {
    render(
      <Notice tone="info" onDismiss={vi.fn()} dismissLabel="Dismiss">
        Hi
      </Notice>,
    );
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeInTheDocument();
  });
});

it("has a plain button", () => {
  render(<Button variant="plain">More</Button>);
  expect(screen.getByRole("button")).toHaveClass("button-plain");
});

it("takes a chip away on a press", async () => {
  const onRemove = vi.fn();
  render(
    <Chip onRemove={onRemove} removeLabel="Remove filter Audio" className="mine">
      Audio
    </Chip>,
  );
  const chip = screen.getByRole("button", { name: "Remove filter Audio" });
  expect(chip).toHaveClass("pick-chip", "mine");
  await userEvent.click(chip);
  expect(onRemove).toHaveBeenCalledExactlyOnceWith();
});

it("opens an external link in a new tab", () => {
  render(<ExternalLink href="https://example.com/">Help</ExternalLink>);
  const link = screen.getByRole("link", { name: "Help" });
  expect(link).toHaveAttribute("target", "_blank");
  expect(link).toHaveAttribute("rel", "noreferrer");
});

it("announces what was removed and brings it back", async () => {
  const onUndo = vi.fn();
  render(<UndoBar onUndo={onUndo}>2 removed</UndoBar>);
  expect(screen.getByRole("status")).toHaveTextContent("2 removed");
  await userEvent.click(screen.getByRole("button", { name: "Rückgängig" }));
  expect(onUndo).toHaveBeenCalledExactlyOnceWith();
});

it("runs the actions of a bar and locks one or all", async () => {
  const onClick = vi.fn();
  const actions = [
    { id: "a", icon: <svg />, label: "Load", onClick },
    { id: "b", icon: <svg />, label: "Pin", onClick, disabled: true },
  ];
  const { rerender } = render(<ActionBar label="Selection" actions={actions} />);
  expect(screen.getByRole("group", { name: "Selection" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Pin" })).toBeDisabled();
  await userEvent.click(screen.getByRole("button", { name: "Load" }));
  expect(onClick).toHaveBeenCalledExactlyOnceWith();
  rerender(<ActionBar label="Selection" actions={actions} disabled />);
  expect(screen.getByRole("button", { name: "Load" })).toBeDisabled();
});

describe("Sheet", () => {
  it("is modal while open and gone when closed", () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Sheet open onClose={onClose} title="Report" tall>
        Body
      </Sheet>,
    );
    const dialog = screen.getByRole("dialog", { name: "Report" });
    expect(dialog).toHaveAttribute("data-modal", "true");
    expect(dialog).toHaveClass("sheet-dialog-tall");
    rerender(<Sheet open={false} onClose={onClose} title="Report" />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes by its button, Escape and a press beside it, not by one inside", async () => {
    const onClose = vi.fn();
    render(
      <Sheet open onClose={onClose} title="Report" closeLabel="Close">
        Body
      </Sheet>,
    );
    const dialog = screen.getByRole("dialog");
    fireEvent.pointerDown(screen.getByText("Body"));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    fireEvent.pointerDown(dialog);
    const cancel = new Event("cancel", { cancelable: true });
    fireEvent(dialog, cancel);
    expect(cancel.defaultPrevented).toBe(true);
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});

describe("list", () => {
  it("names a group by its title", () => {
    const { container } = render(
      <>
        <ListGroup title="Look" footer="Only here">
          x
        </ListGroup>
        <ListGroup>y</ListGroup>
      </>,
    );
    expect(screen.getByRole("group", { name: "Look" })).toHaveTextContent("LookxOnly here");
    expect(container.querySelectorAll(".option-group")[1]).not.toHaveAttribute("aria-labelledby");
  });

  it("tells pages, choices, actions and plain values apart", async () => {
    const onClick = vi.fn();
    const { container } = render(
      <>
        <ListRow label="Theme" value="Nord" trailing="page" onClick={onClick} current icon={<svg />} iconColor="red" />
        <ListRow label="Newest" trailing="chosen" onClick={onClick} />
        <ListRow label="Oldest" trailing="unchosen" onClick={onClick} />
        <ListRow label="Reset" onClick={onClick} disabled />
        <ListRow label="Version" value="1.0" />
      </>,
    );
    const page = screen.getByRole("button", { name: /^Theme/ });
    expect(page).toHaveAttribute("aria-current", "page");
    expect(page.querySelector(".option-row-icon")).toHaveStyle({ backgroundColor: "rgb(255, 0, 0)" });
    expect(screen.getByRole("radio", { name: "Newest" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Oldest" })).not.toBeChecked();
    expect(screen.getByRole("button", { name: "Reset" })).toBeDisabled();
    expect(container.lastElementChild!.tagName).toBe("DIV");
    await userEvent.click(page);
    expect(onClick).toHaveBeenCalledExactlyOnceWith();
  });

  it("switches by a press anywhere on the row", async () => {
    const onChange = vi.fn();
    render(<SwitchRow label="Save" checked={false} onChange={onChange} />);
    await userEvent.click(screen.getByText("Save"));
    expect(onChange).toHaveBeenCalledExactlyOnceWith(true);
  });
});
