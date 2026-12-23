import { useLayoutEffect, useRef, useState } from "react";
function isModal(dialog) {
    return dialog.matches(":modal");
}
/**
 * A container that stays reachable while modal dialogs are open. Everything outside the topmost modal dialog is inert
 * and below its backdrop, so the container moves into that dialog (else into the body) and is shown as a manual popover,
 * which puts it into the top layer. It is one and the same node all along, so its React content keeps its state.
 *
 * `shown` attaches the container; `moves` changes each time it was attached somewhere else.
 */
export function useTopLayerHost(shown) {
    const [host] = useState(() => {
        const element = document.createElement("div");
        element.className = "notice-host";
        if (typeof element.showPopover === "function")
            element.setAttribute("popover", "manual");
        return element;
    });
    const [moves, setMoves] = useState(0);
    const wanted = useRef(shown);
    const sync = useRef(null);
    // Watches the dialogs from the start: only then the order in which they were opened is known.
    useLayoutEffect(() => {
        let stack = [];
        const place = (toggled) => {
            const open = Array.from(document.querySelectorAll("dialog[open]")).filter(isModal);
            const kept = stack.filter((dialog) => open.includes(dialog) && !toggled.has(dialog));
            stack = [...kept, ...open.filter((dialog) => !kept.includes(dialog))];
            if (!wanted.current) {
                host.remove();
                return;
            }
            const target = stack.at(-1) ?? document.body;
            // A dialog that was closed and opened again lies above the popover, so it is shown anew.
            if (host.parentNode === target && !toggled.has(target))
                return;
            host.remove();
            target.append(host);
            host.showPopover?.();
            setMoves((count) => count + 1);
        };
        const observer = new MutationObserver((records) => {
            place(new Set(records.filter((record) => record.type === "attributes").map((record) => record.target)));
        });
        observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
        sync.current = () => place(new Set());
        return () => {
            observer.disconnect();
            host.remove();
        };
    }, [host]);
    useLayoutEffect(() => {
        wanted.current = shown;
        sync.current(); // set by the effect above
    }, [shown]);
    return { host, moves };
}
