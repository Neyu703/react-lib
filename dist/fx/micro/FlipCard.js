import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { classes } from "../motion.js";
import { Turn } from "./icons.js";
const INTERACTIVE = "a,button,input,select,textarea,label,summary,[role='button'],[tabindex]";
/** Two sides of a card. A press on the card or its corner button turns it; the hidden side is inert. */
export function FlipCard({ front, back, flipped, onFlip, label = "Karte umdrehen", className }) {
    const [own, setOwn] = useState(false);
    const shown = flipped ?? own;
    const flip = () => {
        setOwn(!shown);
        onFlip?.(!shown);
    };
    const press = (event) => {
        const hit = event.target.closest(INTERACTIVE);
        if (!hit && !window.getSelection()?.toString())
            flip();
    };
    return (_jsxs("div", { className: classes("fx-flipcard", className), "data-flipped": shown || undefined, children: [_jsxs("div", { className: "fx-flipcard-inner", onClick: press, children: [_jsx("div", { className: "fx-flipcard-face", "data-side": "front", inert: shown, children: front }), _jsx("div", { className: "fx-flipcard-face", "data-side": "back", inert: !shown, children: back })] }), _jsx("button", { type: "button", className: "fx-flipcard-turn fx-plain", "aria-pressed": shown, "aria-label": label, title: label, onClick: flip, children: _jsx(Turn, {}) })] }));
}
