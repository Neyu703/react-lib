import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { classes, reducedMotion } from "../motion.js";
/** A lit border around its content. Colour from `--fx-accent`. */
export function BorderBeam({ children, variant = "beam", duration = 4, width = 2, className }) {
    const id = useId().replaceAll(":", "");
    const electric = variant === "electric";
    return (_jsxs("div", { className: classes("fx-beam", `fx-beam-${variant}`, className), style: { "--fx-duration": `${duration}s`, "--fx-width": `${width}px` }, children: [children, electric && (_jsxs(_Fragment, { children: [_jsx(ElectricFilter, { id: id, duration: duration }), _jsx("span", { className: "fx-beam-arc", "aria-hidden": "true", style: { filter: `url(#${id})` } })] }))] }));
}
/** An SVG filter that shakes what it is applied to like a discharge. */
export function ElectricFilter({ id, duration, scale = 9 }) {
    return (_jsx("svg", { className: "fx-defs", "aria-hidden": "true", focusable: "false", children: _jsxs("filter", { id: id, x: "-20%", y: "-20%", width: "140%", height: "140%", children: [_jsx("feTurbulence", { type: "fractalNoise", baseFrequency: "0.035", numOctaves: "2", result: "noise", children: !reducedMotion() && (_jsx("animate", { attributeName: "seed", values: "1;9;3;14;6;11;2;8", dur: `${duration / 4}s`, calcMode: "discrete", repeatCount: "indefinite" })) }), _jsx("feDisplacementMap", { in: "SourceGraphic", in2: "noise", scale: scale })] }) }));
}
