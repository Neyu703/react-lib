import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { isMarkPattern, overlay, paint } from "../../effects/paint.js";
import { readPixels } from "../../effects/readPixels.js";
import { animate } from "../../effects/ticker.js";
import { toneMap } from "../../effects/tones.js";
/**
 * A pixel image with a rarity and a modifier effect. Shows the plain image while loading, without an
 * effect, or when its pixels cannot be read. Stands still with reduced motion or `data-motion="off"`.
 */
export function EffectImage({ src, alt, look, modifier, resolution = 128, className }) {
    const [loaded, setLoaded] = useState(null);
    const canvas = useRef(null);
    // a modifier alone colours the figure itself, over a rarity it only adds its marks
    const base = look ?? modifier;
    const wanted = Boolean(base);
    const key = `${resolution} ${src}`;
    const tones = wanted && loaded?.key === key ? loaded.tones : null;
    const classes = className ? `effect-image ${className}` : "effect-image";
    useEffect(() => {
        if (!wanted)
            return undefined;
        const image = new Image();
        image.crossOrigin = "anonymous";
        image.onload = () => {
            const pixels = readPixels(image, resolution);
            if (pixels)
                setLoaded({ key, tones: toneMap(pixels) });
        };
        image.src = src;
        return () => {
            image.onload = null;
        };
    }, [wanted, key, src, resolution]);
    useEffect(() => {
        const context = canvas.current?.getContext("2d");
        if (!tones || !context || !base)
            return undefined;
        const frameData = context.createImageData(tones.width, tones.height);
        return animate((frame) => {
            paint(tones, base, frame, frameData.data);
            if (look && modifier && isMarkPattern(modifier.pattern))
                overlay(tones, { ...modifier, pattern: modifier.pattern }, frame, frameData.data);
            context.putImageData(frameData, 0, 0);
        });
    }, [tones, look, modifier]);
    if (!tones)
        return _jsx("img", { className: classes, src: src, alt: alt, draggable: false });
    return (_jsx("canvas", { ref: canvas, className: classes, width: tones.width, height: tones.height, role: alt ? "img" : "presentation", "aria-label": alt || undefined }));
}
