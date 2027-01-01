import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { BulkBar } from "./BulkBar.js";
import { SelectionCheckbox } from "../inputs/SelectionCheckbox.js";
import { selectionState, toggleSelected } from "../../shared/selection.js";
import { moveBlock, shiftBlock } from "../../shared/stackOrder.js";
import { useFlip } from "../hooks/useFlip.js";
const TEXTS = {
    select: (label) => `${label} wählen`,
    drag: (label) => `${label} ziehen (Alt und Pfeiltasten verschieben)`,
    up: "Nach oben",
    down: "Nach unten",
    moved: (count, position) => `${count} Einträge an Position ${position} verschoben`,
};
const START_PX = 10;
/** A sortable list where several picked rows travel together: while dragging they collapse into one stack with a
 *  count and the others make room. Without dragging: Alt and arrows on the handle, or the buttons of the bar. */
export function StackList({ label, items, selected, onSelectedChange, onReorder, texts = TEXTS, className }) {
    const list = useRef(null);
    const press = useRef(null);
    const [drag, setDrag] = useState(null);
    const [announcement, setAnnouncement] = useState("");
    const ids = items.map((item) => item.id);
    const { picked } = selectionState(ids, selected);
    const block = (id) => (picked.includes(id) ? picked : [id]);
    const rows = drag ? items.filter((item) => !drag.moving.includes(item.id)) : items;
    useFlip(list, `${rows.map((item) => item.id).join()}|${drag?.index ?? ""}`);
    const commit = (order, moving) => {
        if (order.join("\n") === ids.join("\n"))
            return;
        onReorder(order);
        setAnnouncement(texts.moved(moving.length, order.findIndex((id) => moving.includes(id)) + 1));
    };
    /** The row the pointer is above the middle of decides where the block lands. */
    const indexAt = (y, moving) => {
        const others = [...list.current.querySelectorAll(".stack-row:not(.flip-ghost)")].filter((row) => !moving.includes(row.dataset.id));
        const at = others.findIndex((row) => {
            const box = row.getBoundingClientRect();
            return y < box.top + box.height / 2;
        });
        return at === -1 ? others.length : at;
    };
    const onPointerMove = (event) => {
        const start = press.current;
        if (!start)
            return;
        if (!drag && Math.hypot(event.clientX - start.x, event.clientY - start.y) < START_PX)
            return;
        const moving = drag?.moving ?? block(start.id);
        setDrag({ moving, x: event.clientX, y: event.clientY, index: indexAt(event.clientY, moving) });
    };
    const end = (drop) => {
        press.current = null;
        if (!drag)
            return;
        setDrag(null);
        if (drop)
            commit(moveBlock(ids, drag.moving, drag.index), drag.moving);
    };
    const onKeyDown = (event, id) => {
        if (event.key === "Escape" && drag) {
            event.preventDefault();
            event.stopPropagation();
            press.current = null;
            setDrag(null);
            return;
        }
        if (!event.altKey || (event.key !== "ArrowUp" && event.key !== "ArrowDown"))
            return;
        event.preventDefault();
        const moving = block(id);
        commit(shiftBlock(ids, moving, event.key === "ArrowUp" ? -1 : 1), moving);
    };
    // Dragged rows stay in the page, only hidden: a removed handle would lose the pointer
    const rendered = items.map((item) => {
        const chosen = picked.includes(item.id);
        const lifted = drag?.moving.includes(item.id) ?? false;
        return (_jsxs("li", { className: "stack-row", hidden: lifted, "data-tile": lifted ? undefined : item.id, "data-id": item.id, "data-selected": chosen || undefined, children: [_jsx("button", { type: "button", className: "stack-handle", "aria-label": texts.drag(item.label), title: texts.drag(item.label), onPointerDown: (event) => {
                        if (event.button > 0)
                            return;
                        event.currentTarget.setPointerCapture(event.pointerId);
                        press.current = { id: item.id, x: event.clientX, y: event.clientY };
                    }, onPointerMove: onPointerMove, onPointerUp: () => end(true), onPointerCancel: () => end(false), onKeyDown: (event) => onKeyDown(event, item.id), children: _jsx("span", { "aria-hidden": "true", children: "\u283F" }) }), _jsx(SelectionCheckbox, { label: texts.select(item.label), checked: chosen, onChange: (on) => onSelectedChange(toggleSelected(selected, item.id, on)) }), _jsx("div", { className: "stack-content", children: item.content })] }, item.id));
    });
    if (drag) {
        // the gap goes before the row that will follow the block
        const next = rows[drag.index];
        const at = next ? items.indexOf(next) : items.length;
        rendered.splice(at, 0, _jsx("li", { className: "stack-gap", "data-tile": "stack-gap", "aria-hidden": "true" }, "gap"));
    }
    return (_jsxs("div", { className: ["stack-list", className ?? ""].filter(Boolean).join(" "), "data-dragging": drag ? true : undefined, children: [_jsx("ul", { ref: list, className: "stack-rows", "aria-label": label, children: rendered }), _jsxs(BulkBar, { count: picked.length, onClear: () => onSelectedChange([]), children: [_jsx("button", { type: "button", className: "button button-secondary", onClick: () => commit(shiftBlock(ids, picked, -1), picked), children: texts.up }), _jsx("button", { type: "button", className: "button button-secondary", onClick: () => commit(shiftBlock(ids, picked, 1), picked), children: texts.down })] }), drag ? (_jsxs("div", { className: "stack-preview", style: { left: drag.x, top: drag.y }, "aria-hidden": "true", children: [items.find((item) => item.id === drag.moving[0]).label, drag.moving.length > 1 ? _jsx("span", { className: "stack-count", children: drag.moving.length }) : null] })) : null, _jsx("span", { className: "visually-hidden", role: "status", children: announcement })] }));
}
