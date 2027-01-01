import { type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode, useRef, useState } from "react";
import { BulkBar } from "./BulkBar.js";
import { SelectionCheckbox } from "../inputs/SelectionCheckbox.js";
import { selectionState, toggleSelected } from "../../shared/selection.js";
import { moveBlock, shiftBlock } from "../../shared/stackOrder.js";
import { useFlip } from "../hooks/useFlip.js";

export interface StackItem {
  id: string;
  /** Name for screen readers and the drag preview. */
  label: string;
  content: ReactNode;
}

export type StackListTexts = {
  select: (label: string) => string;
  drag: (label: string) => string;
  up: string;
  down: string;
  moved: (count: number, position: number) => string;
};

const TEXTS: StackListTexts = {
  select: (label) => `${label} wählen`,
  drag: (label) => `${label} ziehen (Alt und Pfeiltasten verschieben)`,
  up: "Nach oben",
  down: "Nach unten",
  moved: (count, position) => `${count} Einträge an Position ${position} verschoben`,
};

export type StackListProps = {
  /** Accessible name of the list. */
  label: string;
  items: StackItem[];
  selected: readonly string[];
  onSelectedChange: (selected: string[]) => void;
  /** The new order of all ids; the app keeps it. */
  onReorder: (order: string[]) => void;
  texts?: StackListTexts;
  className?: string;
};

const START_PX = 10;

interface Drag {
  moving: string[];
  x: number;
  y: number;
  /** Place of the block among the rows that stay. */
  index: number;
}

/** A sortable list where several picked rows travel together: while dragging they collapse into one stack with a
 *  count and the others make room. Without dragging: Alt and arrows on the handle, or the buttons of the bar. */
export function StackList({ label, items, selected, onSelectedChange, onReorder, texts = TEXTS, className }: StackListProps) {
  const list = useRef<HTMLUListElement>(null);
  const press = useRef<{ id: string; x: number; y: number } | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const ids = items.map((item) => item.id);
  const { picked } = selectionState(ids, selected);
  const block = (id: string): string[] => (picked.includes(id) ? picked : [id]);
  const rows = drag ? items.filter((item) => !drag.moving.includes(item.id)) : items;
  useFlip(list, `${rows.map((item) => item.id).join()}|${drag?.index ?? ""}`);

  const commit = (order: string[], moving: string[]): void => {
    if (order.join("\n") === ids.join("\n")) return;
    onReorder(order);
    setAnnouncement(texts.moved(moving.length, order.findIndex((id) => moving.includes(id)) + 1));
  };

  /** The row the pointer is above the middle of decides where the block lands. */
  const indexAt = (y: number, moving: string[]): number => {
    const others = [...list.current!.querySelectorAll<HTMLElement>(".stack-row:not(.flip-ghost)")].filter(
      (row) => !moving.includes(row.dataset.id!),
    );
    const at = others.findIndex((row) => {
      const box = row.getBoundingClientRect();
      return y < box.top + box.height / 2;
    });
    return at === -1 ? others.length : at;
  };

  const onPointerMove = (event: ReactPointerEvent): void => {
    const start = press.current;
    if (!start) return;
    if (!drag && Math.hypot(event.clientX - start.x, event.clientY - start.y) < START_PX) return;
    const moving = drag?.moving ?? block(start.id);
    setDrag({ moving, x: event.clientX, y: event.clientY, index: indexAt(event.clientY, moving) });
  };

  const end = (drop: boolean): void => {
    press.current = null;
    if (!drag) return;
    setDrag(null);
    if (drop) commit(moveBlock(ids, drag.moving, drag.index), drag.moving);
  };

  const onKeyDown = (event: KeyboardEvent, id: string): void => {
    if (event.key === "Escape" && drag) {
      event.preventDefault();
      event.stopPropagation();
      press.current = null;
      setDrag(null);
      return;
    }
    if (!event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
    event.preventDefault();
    const moving = block(id);
    commit(shiftBlock(ids, moving, event.key === "ArrowUp" ? -1 : 1), moving);
  };

  // Dragged rows stay in the page, only hidden: a removed handle would lose the pointer
  const rendered = items.map((item) => {
    const chosen = picked.includes(item.id);
    const lifted = drag?.moving.includes(item.id) ?? false;
    return (
      <li
        key={item.id}
        className="stack-row"
        hidden={lifted}
        data-tile={lifted ? undefined : item.id}
        data-id={item.id}
        data-selected={chosen || undefined}
      >
        <button
          type="button"
          className="stack-handle"
          aria-label={texts.drag(item.label)}
          title={texts.drag(item.label)}
          onPointerDown={(event) => {
            if (event.button > 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            press.current = { id: item.id, x: event.clientX, y: event.clientY };
          }}
          onPointerMove={onPointerMove}
          onPointerUp={() => end(true)}
          onPointerCancel={() => end(false)}
          onKeyDown={(event) => onKeyDown(event, item.id)}
        >
          <span aria-hidden="true">⠿</span>
        </button>
        <SelectionCheckbox
          label={texts.select(item.label)}
          checked={chosen}
          onChange={(on) => onSelectedChange(toggleSelected(selected, item.id, on))}
        />
        <div className="stack-content">{item.content}</div>
      </li>
    );
  });
  if (drag) {
    // the gap goes before the row that will follow the block
    const next = rows[drag.index];
    const at = next ? items.indexOf(next) : items.length;
    rendered.splice(at, 0, <li key="gap" className="stack-gap" data-tile="stack-gap" aria-hidden="true" />);
  }

  return (
    <div className={["stack-list", className ?? ""].filter(Boolean).join(" ")} data-dragging={drag ? true : undefined}>
      <ul ref={list} className="stack-rows" aria-label={label}>
        {rendered}
      </ul>
      <BulkBar count={picked.length} onClear={() => onSelectedChange([])}>
        <button type="button" className="button button-secondary" onClick={() => commit(shiftBlock(ids, picked, -1), picked)}>
          {texts.up}
        </button>
        <button type="button" className="button button-secondary" onClick={() => commit(shiftBlock(ids, picked, 1), picked)}>
          {texts.down}
        </button>
      </BulkBar>
      {drag ? (
        <div className="stack-preview" style={{ left: drag.x, top: drag.y }} aria-hidden="true">
          {items.find((item) => item.id === drag.moving[0])!.label}
          {drag.moving.length > 1 ? <span className="stack-count">{drag.moving.length}</span> : null}
        </div>
      ) : null}
      <span className="visually-hidden" role="status">
        {announcement}
      </span>
    </div>
  );
}
