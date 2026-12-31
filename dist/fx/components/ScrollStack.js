import { jsx as _jsx } from "react/jsx-runtime";
import { Children } from "react";
import { classes } from "../motion.js";
/** Cards that stick one over the other while the page scrolls. Where supported, covered ones step back. */
export function ScrollStack({ top = 16, peek = 14, className, children, ...rest }) {
    return (_jsx("ol", { ...rest, className: classes("fx-scroll-stack", className), children: Children.map(children, (child, at) => (_jsx("li", { style: { top: top + at * peek, "--fx-at": at }, children: _jsx("div", { children: child }) }))) }));
}
