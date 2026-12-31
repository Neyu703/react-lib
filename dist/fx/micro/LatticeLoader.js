import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** A grid of dots that light up in a pattern while something loads. */
export function LatticeLoader({ label = "Lädt", side = 4, pattern = "wave", className }) {
    const middle = (side - 1) / 2;
    return (_jsxs("span", { className: classes("fx-lattice", className), role: "status", style: { "--fx-side": side }, children: [_jsx("span", { className: "fx-sr", children: label }), Array.from({ length: side * side }, (_, at) => {
                const x = at % side;
                const y = Math.floor(at / side);
                const rank = pattern === "wave" ? x + y : Math.hypot(x - middle, y - middle) * 1.6;
                return _jsx("i", { "aria-hidden": "true", style: { "--fx-rank": rank } }, at);
            })] }));
}
