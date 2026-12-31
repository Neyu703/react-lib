import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { glassMap } from "./glassMap.js";
/** Only Chromium applies an SVG filter to a backdrop; `userAgentData` exists there alone. */
const canRefract = () => "userAgentData" in navigator;
/** A pane of glass: frosted everywhere, and in Chromium its rim also bends what lies behind, like a lens. */
export function GlassSurface({ radius = 24, depth = 70, className, style, children, ...rest }) {
    const ref = useRef(null);
    const id = `glass-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
    const [size, setSize] = useState(null);
    useLayoutEffect(() => {
        if (!canRefract())
            return undefined;
        const element = ref.current;
        const measure = () => setSize({ width: element.offsetWidth, height: element.offsetHeight });
        measure();
        if (typeof ResizeObserver !== "function")
            return undefined;
        const observer = new ResizeObserver(measure);
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    const lens = size ? { backdropFilter: `url(#${id}) blur(3px) saturate(180%) brightness(1.08)` } : {};
    return (_jsxs("div", { ref: ref, className: ["glass", size ? "glass-lens" : "", className ?? ""].filter(Boolean).join(" "), style: { borderRadius: radius, ...lens, ...style }, ...rest, children: [size ? (_jsx("svg", { className: "glass-filter", width: "0", height: "0", "aria-hidden": "true", children: _jsxs("filter", { id: id, colorInterpolationFilters: "sRGB", x: "0", y: "0", width: "100%", height: "100%", children: [_jsx("feImage", { href: glassMap(size.width, size.height, radius), width: size.width, height: size.height, result: "map" }), _jsx("feDisplacementMap", { in: "SourceGraphic", in2: "map", scale: -depth, xChannelSelector: "R", yChannelSelector: "B" })] }) })) : null, children] }));
}
