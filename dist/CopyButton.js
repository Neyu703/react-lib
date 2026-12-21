import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { Button } from "./Button.js";
import { copyText } from "./clipboard.js";
/** Copies `text` and shows `copiedLabel` for a moment. A failed copy leaves the button idle. */
export function CopyButton({ text, label = "Kopieren", copiedLabel = "Kopiert", feedbackMs = 1500, variant, size, }) {
    const [copied, setCopied] = useState(false);
    const timer = useRef(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    const copy = () => {
        copyText(text).then(() => {
            setCopied(true);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setCopied(false), feedbackMs);
        }, () => undefined);
    };
    return (_jsx(Button, { variant: variant, size: size, onClick: copy, "aria-live": "polite", children: copied ? copiedLabel : label }));
}
