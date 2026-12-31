import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { createDistortion } from "./distortionRenderer.js";
import { classes, reducedMotion } from "../motion.js";
/** A live WebGL surface. Without WebGL2 the plain picture stands there. */
export function Distortion({ variant = "ripple", image, label, children, className }) {
    const host = useRef(null);
    const [state, setState] = useState("loading");
    const needsImage = variant === "ripple" || variant === "mesh" || variant === "metal";
    useEffect(() => {
        // a new canvas per run: a released WebGL context cannot be taken again
        const canvas = document.createElement("canvas");
        let surface = null;
        let gone = false;
        const start = (picture) => {
            if (gone)
                return;
            host.current.prepend(canvas);
            surface = createDistortion(canvas, variant, picture, reducedMotion());
            if (!surface)
                canvas.remove();
            setState(surface ? "ready" : "failed");
        };
        setState("loading");
        if (needsImage && image) {
            const picture = new Image();
            picture.crossOrigin = "anonymous";
            picture.onload = () => start(picture);
            picture.onerror = () => !gone && setState("failed");
            picture.src = image;
        }
        else if (needsImage) {
            setState("failed");
        }
        else {
            start(null);
        }
        return () => {
            gone = true;
            surface?.destroy();
            canvas.remove();
        };
    }, [variant, image, needsImage]);
    return (_jsxs("div", { ref: host, className: classes("fx-distortion", `fx-distortion-${variant}`, `fx-${state}`, className), role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label || children ? undefined : true, "aria-busy": state === "loading" || undefined, children: [state === "failed" && needsImage && image && _jsx("img", { src: image, alt: "" }), children] }));
}
