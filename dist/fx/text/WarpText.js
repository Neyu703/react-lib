import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { useCanvas } from "../canvas.js";
import { classes } from "../motion.js";
/** Canvas text that is bent slice by slice. */
export function WarpText({ text, variant = "wave", className }) {
    const sheet = useRef(null);
    const ref = useCanvas(({ ctx, width, height, time, pointer, still }) => {
        const source = (sheet.current ??= document.createElement("canvas"));
        source.width = Math.max(1, Math.round(width));
        source.height = Math.max(1, Math.round(height));
        const draft = source.getContext("2d");
        let size = height * 0.6;
        draft.font = `900 ${size}px system-ui, sans-serif`;
        size *= Math.min(1, (width * 0.9) / (draft.measureText(text).width || 1));
        draft.font = `900 ${size}px system-ui, sans-serif`;
        draft.textAlign = "center";
        draft.textBaseline = "middle";
        draft.fillStyle = getComputedStyle(ctx.canvas).color;
        draft.fillText(text, width / 2, height / 2);
        ctx.clearRect(0, 0, width, height);
        if (still) {
            ctx.drawImage(source, 0, 0);
            return;
        }
        if (variant === "wave") {
            const strength = pointer.inside ? 14 : 7;
            for (let x = 0; x < source.width; x += 3) {
                const shift = Math.sin(x * 0.025 - time * 4) * strength;
                ctx.drawImage(source, x, 0, 3, source.height, x, shift, 3, source.height);
            }
        }
        else {
            const strength = pointer.inside ? 16 : 3;
            for (let y = 0; y < source.height; y += 2) {
                ctx.drawImage(source, 0, y, source.width, 2, (Math.random() - 0.5) * strength, y, source.width, 2);
            }
        }
    }, [text, variant]);
    return (_jsxs("span", { className: classes("fx-warp-text", className), children: [_jsx("span", { className: "fx-sr", children: text }), _jsx("canvas", { ref: ref, "aria-hidden": "true" })] }));
}
