import { jsx as _jsx } from "react/jsx-runtime";
/** Underlined text that opens a page outside the app, in a new tab. */
export function ExternalLink({ href, children, className }) {
    return (_jsx("a", { className: ["external-link", className].filter(Boolean).join(" "), href: href, target: "_blank", rel: "noreferrer", children: children }));
}
