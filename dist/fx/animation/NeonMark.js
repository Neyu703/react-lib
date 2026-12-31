import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { ElectricFilter } from "./BorderBeam.js";
import { classes } from "../motion.js";
/** Lets a mark light up like a neon sign, or crackle like a live wire. */
export function NeonMark({ children, variant = "neon", className }) {
    const id = useId().replaceAll(":", "");
    const electric = variant === "electric";
    return (_jsxs("span", { className: classes("fx-neonmark", `fx-neonmark-${variant}`, className), children: [electric && _jsx(ElectricFilter, { id: id, duration: 3, scale: 6 }), _jsx("span", { style: electric ? { "--fx-filter": `url(#${id})` } : undefined, children: children })] }));
}
