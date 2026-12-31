import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCanvas } from "../canvas.js";
import { classes } from "../motion.js";
const RAMP = " .:-=+*#%@";
/** The word rendered as a waving field of characters; the pointer stirs it up. */
export function AsciiText({ text, cell = 9, className }) {
    const ref = useCanvas(({ ctx, width, height, time, pointer }) => {
        const columns = Math.floor(width / (cell * 0.62));
        const rows = Math.floor(height / cell);
        if (!columns || !rows)
            return;
        // the word is drawn at one pixel per cell, then each covered cell becomes a character
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = `900 ${rows * 0.85}px system-ui, sans-serif`;
        const squeeze = Math.min(1 / 0.62, (columns * 0.95) / ctx.measureText(text).width);
        ctx.translate(columns / 2, rows / 2);
        ctx.scale(squeeze, 1);
        ctx.fillText(text, 0, 0);
        const image = ctx.getImageData(0, 0, columns, rows);
        ctx.restore();
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = getComputedStyle(ctx.canvas).color;
        ctx.font = `${cell}px ui-monospace, monospace`;
        ctx.textBaseline = "top";
        for (let y = 0; y < rows; y += 1) {
            for (let x = 0; x < columns; x += 1) {
                const cover = image.data[(y * columns + x) * 4 + 3] / 255;
                if (cover < 0.2)
                    continue;
                const px = x * cell * 0.62;
                const near = pointer.inside ? Math.max(0, 1 - Math.hypot(px - pointer.x, y * cell - pointer.y) / 90) : 0;
                const wave = (Math.sin(x * 0.35 - time * 3 + y * 0.2) + 1) / 2;
                const level = Math.min(1, cover * (0.45 + wave * 0.55) + near);
                const char = near > 0.4 ? RAMP[1 + Math.floor(Math.random() * (RAMP.length - 1))] : RAMP[Math.round(level * (RAMP.length - 1))];
                ctx.fillText(char, px, y * cell + Math.sin(x * 0.2 + time * 2) * 2);
            }
        }
    }, [text, cell]);
    return (_jsxs("span", { className: classes("fx-ascii-text", className), children: [_jsx("span", { className: "fx-sr", children: text }), _jsx("canvas", { ref: ref, "aria-hidden": "true" })] }));
}
