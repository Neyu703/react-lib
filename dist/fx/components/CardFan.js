import { jsx as _jsx } from "react/jsx-runtime";
import { useRef, useState } from "react";
import { classes, useInView } from "../motion.js";
/** A hand of cards that bounces in. The one under the pointer or with focus stands up, the others make room. */
export function CardFan({ label, cards, onSelect, spread = 8, className }) {
    const [active, setActive] = useState();
    const list = useRef(null);
    const seen = useInView(list);
    const middle = (cards.length - 1) / 2;
    return (_jsx("ul", { ref: list, className: classes("fx-fan", seen && "fx-in", className), "aria-label": label, children: cards.map((card, at) => (_jsx("li", { style: {
                "--fx-at": at - middle,
                "--fx-turn": at === active ? "0deg" : `${(at - middle) * spread}deg`,
                "--fx-push": active === undefined || at === active ? 0 : Math.sign(at - active),
                "--fx-delay": `${at * 60}ms`,
            }, "data-active": at === active || undefined, children: _jsx("button", { type: "button", className: "fx-plain", "aria-label": card.label, onPointerEnter: () => setActive(at), onPointerLeave: () => setActive(undefined), onFocus: () => setActive(at), onBlur: () => setActive(undefined), onClick: () => onSelect?.(card.id), children: card.content }) }, card.id))) }));
}
