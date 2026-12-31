import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** A soft glow in the colours of a cover, taken from the picture itself. Only for covers and video. */
export function CoverGlow({ src, children, className }) {
    return (_jsxs("div", { className: ["cover-glow", className ?? ""].filter(Boolean).join(" "), children: [_jsx("img", { className: "cover-glow-light", src: src, alt: "", "aria-hidden": "true" }), children] }));
}
