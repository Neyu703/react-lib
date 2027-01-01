import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { Button } from "./Button.js";
import { copyText } from "../hooks/clipboard.js";
/** Copies `text` and shows `copiedLabel` (or `failedLabel`) for a moment. The button does not shrink meanwhile. */
export function CopyButton({ text, label = "Kopieren", copiedLabel = "Kopiert", failedLabel = "Nicht kopiert", feedbackMs = 1500, variant, size, }) {
    const [feedback, setFeedback] = useState(null);
    const timer = useRef(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    const copy = (event) => {
        const button = event.currentTarget;
        // a second copy during the feedback must not take the feedback's width as the idle one
        button.style.minWidth ||= `${button.offsetWidth}px`;
        const show = (result) => {
            setFeedback(result);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => {
                button.style.minWidth = "";
                setFeedback(null);
            }, feedbackMs);
        };
        copyText(text).then(() => show("copied"), () => show("failed"));
    };
    return (_jsx(Button, { variant: variant, size: size, onClick: copy, "aria-live": "polite", children: feedback === "copied" ? copiedLabel : feedback === "failed" ? failedLabel : label }));
}
