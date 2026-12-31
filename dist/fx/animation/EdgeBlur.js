import { jsx as _jsx } from "react/jsx-runtime";
import { classes } from "../motion.js";
const LAYERS = 5;
/**
 * A blur that grows towards one edge. Put it inside a positioned box, over content that scrolls
 * underneath. It takes no clicks.
 */
export function EdgeBlur({ edge = "bottom", size = "30%", strength = 12, className }) {
    return (_jsx("div", { className: classes("fx-edge-blur", `fx-edge-${edge}`, className), "aria-hidden": "true", style: { "--fx-size": size }, children: Array.from({ length: LAYERS }, (_, at) => (_jsx("i", { style: {
                // each layer is twice as strong and reaches less far in
                "--fx-blur": `${strength / 2 ** (LAYERS - 1 - at)}px`,
                "--fx-start": `${(at / LAYERS) * 100}%`,
            } }, at))) }));
}
