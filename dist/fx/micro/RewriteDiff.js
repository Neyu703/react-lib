import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Fragment, useMemo } from "react";
import { classes } from "../motion.js";
import { diffWords } from "./diffWords.js";
/** A suggested rewrite, word by word: old words are struck, new ones light up, then one side wins. */
export function RewriteDiff({ before, after, state = "pending", onAccept, onReject, acceptLabel = "Übernehmen", rejectLabel = "Verwerfen", className, }) {
    const parts = useMemo(() => diffWords(before, after), [before, after]);
    return (_jsxs("div", { className: classes("fx-diff", className), "data-state": state, children: [_jsx("p", { children: parts.map((part, at) => {
                    if (part.kind === "same")
                        return _jsx(Fragment, { children: part.text }, at);
                    const Tag = part.kind === "gone" ? "del" : "ins";
                    return (_jsx(Tag, { style: { animationDelay: `${at * 60}ms` }, children: part.text }, at));
                }) }), state === "pending" && (onAccept || onReject) ? (_jsxs("div", { className: "fx-diff-actions", children: [onReject ? (_jsx("button", { type: "button", className: "fx-plain", onClick: onReject, children: rejectLabel })) : null, onAccept ? (_jsx("button", { type: "button", className: "fx-diff-accept fx-plain", onClick: onAccept, children: acceptLabel })) : null] })) : null] }));
}
