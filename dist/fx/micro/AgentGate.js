import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { classes } from "../motion.js";
import { StatusMark } from "./StatusMark.js";
const TEXTS = { allow: "Erlauben", always: "Immer erlauben", deny: "Ablehnen", allowed: "Erlaubt", denied: "Abgelehnt" };
/** The question before an agent acts: what, the detail, and the answer. Once answered it folds to one line. */
export function AgentGate({ title, detail, state, onAllow, onDeny, onAlways, texts, className }) {
    const id = useId();
    const text = { ...TEXTS, ...texts };
    const asking = state === "asking";
    return (_jsxs("div", { className: classes("fx-gate", className), "data-state": state, role: "group", "aria-labelledby": id, children: [_jsxs("div", { className: "fx-gate-head", children: [_jsx(StatusMark, { status: asking ? "warning" : state === "allowed" ? "success" : "error", label: asking ? title : text[state], size: 22 }), _jsx("strong", { id: id, children: title }), asking ? null : _jsx("span", { children: text[state] })] }), _jsx("div", { className: "fx-gate-more", inert: !asking, children: _jsxs("div", { children: [detail ? _jsx("code", { children: detail }) : null, _jsxs("div", { className: "fx-gate-actions", children: [_jsx("button", { type: "button", className: "fx-gate-deny fx-plain", onClick: onDeny, children: text.deny }), onAlways ? (_jsx("button", { type: "button", className: "fx-plain", onClick: onAlways, children: text.always })) : null, _jsx("button", { type: "button", className: "fx-gate-allow fx-plain", onClick: onAllow, children: text.allow })] })] }) })] }));
}
