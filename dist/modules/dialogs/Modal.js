import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, } from "react";
import { createPortal } from "react-dom";
import { saveDialogBox } from "./dialogBoxes.js";
import { blockNativeContextMenu } from "./nativeContextMenu.js";
import { moveTo, remember, place, placeAlongsideDialogs } from "./placement.js";
import { dialogClosed, dialogOpened } from "./slice.js";
import { applyPortalTheme } from "../portalTheme/index.js";
import { selectReactLib, useReactLibDispatch, useReactLibSelector, useReactLibStore, } from "../../core/hooks.js";
const TITLE_STRIP = 56;
const WINDOW_STEP = 36;
const popupSlots = new Set();
let topLayer = 1000;
const CONTROLS = "button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], summary";
function useFloating(id, active, ref) {
    const store = useReactLibStore();
    const resets = useReactLibSelector((state) => state.dialogs.boxesReset);
    const seenResets = useRef(resets);
    useEffect(() => {
        const dialog = ref.current;
        if (!active || !dialog)
            return undefined;
        dialog.style.zIndex = String(++topLayer);
        const box = selectReactLib(store.getState()).dialogs.boxes[id];
        if (box?.width)
            dialog.style.width = box.width;
        if (box?.height)
            dialog.style.height = box.height;
        dialog.dataset.wantedX = String(box?.x ?? 0.5);
        dialog.dataset.wantedY = String(box?.y ?? 0.5);
        const refit = () => place(dialog);
        refit();
        if (!box)
            placeAlongsideDialogs(dialog);
        const onUp = () => {
            remember(dialog);
            refit();
            saveDialogBox(store, id, dialog);
        };
        window.addEventListener("pointerup", onUp);
        window.addEventListener("resize", refit);
        return () => {
            window.removeEventListener("pointerup", onUp);
            window.removeEventListener("resize", refit);
        };
    }, [active, id, ref, store]);
    // "Forget all boxes": back to the middle and the original size.
    useEffect(() => {
        if (resets === seenResets.current)
            return;
        seenResets.current = resets;
        const dialog = ref.current;
        if (!active || !dialog)
            return;
        ["left", "top", "width", "height", "maxWidth", "maxHeight"].forEach((p) => {
            dialog.style.removeProperty(p.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`));
        });
        dialog.dataset.wantedX = "0.5";
        dialog.dataset.wantedY = "0.5";
        place(dialog);
        placeAlongsideDialogs(dialog);
    }, [resets, active, ref]);
}
// A reload closes the popup windows of dialogs; that is not the user closing them, so their state (e.g. the wizard step) must survive.
let reloading = false;
window.addEventListener("pagehide", () => {
    reloading = true;
});
/** Opening a dialog focuses its first control; an InfoTip there would open by itself, so the focus moves on. */
function leaveInfoTip(dialog) {
    if (!dialog.ownerDocument.activeElement?.classList.contains("info-tip"))
        return;
    dialog.querySelector(CONTROLS)?.focus();
}
export function Modal({ id, instanceId, windowTitle, open, onClose, children, className, labelledBy, describedBy, exempt = false, blockEscape = false, }) {
    const dispatch = useReactLibDispatch();
    const store = useReactLibStore();
    const portal = useReactLibSelector((state) => state.portalTheme);
    const instance = instanceId ? `${id}-${instanceId}` : id;
    const ref = useRef(null);
    const [popup, setPopup] = useState(null);
    const mode = exempt ? "fixed" : portal.dialogMode;
    const wantsWindow = open && mode === "window";
    const floating = open && mode === "float";
    // stable identity: an inline onClose would otherwise re-run the show/hide effect on every parent render and steal the focus
    const latestOnClose = useRef(onClose);
    latestOnClose.current = onClose;
    const escapeBlocked = useRef(blockEscape);
    escapeBlocked.current = blockEscape;
    const close = useCallback(() => latestOnClose.current(), []);
    // Popup window for mode "window"; falls back to floating when the browser blocks it.
    useLayoutEffect(() => {
        if (!wantsWindow) {
            setPopup(null);
            return undefined;
        }
        // never larger than the app's own window
        const width = Math.min(640, window.outerWidth);
        const height = Math.min(560, window.outerHeight);
        let slot = 0;
        while (popupSlots.has(slot))
            slot++;
        const offset = slot * WINDOW_STEP;
        const opened = window.open("", `dialog-${instance}`, `popup=yes,width=${width},height=${height},left=${Math.round(window.screenX + (window.outerWidth - width) / 2 + offset)},top=${Math.round(window.screenY + (window.outerHeight - height) / 2 + offset)}`);
        if (!opened) {
            setPopup(null);
            return undefined;
        }
        popupSlots.add(slot);
        const doc = opened.document;
        doc.title = `Planner · ${windowTitle}`;
        doc.documentElement.lang = "de";
        document.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
            const copy = doc.createElement("link");
            copy.rel = "stylesheet";
            copy.href = link.href;
            doc.head.append(copy);
        });
        document
            .querySelectorAll("style")
            .forEach((style) => doc.head.append(doc.importNode(style, true)));
        const onKey = (event) => {
            if (event.key === "Escape" && !event.defaultPrevented && !escapeBlocked.current)
                close();
        };
        doc.addEventListener("keydown", onKey);
        blockNativeContextMenu(doc);
        let reportedClosed = false;
        const onHide = () => {
            if (reloading || reportedClosed)
                return;
            reportedClosed = true;
            close();
        };
        // Beim Schließen über die Fenstersteuerung kann das pagehide-Ereignis ausbleiben.
        const checkClosed = () => {
            if (opened.closed)
                onHide();
        };
        const closeCheck = window.setInterval(checkClosed, 250);
        opened.addEventListener("pagehide", onHide);
        window.addEventListener("focus", checkClosed);
        setPopup(opened);
        return () => {
            popupSlots.delete(slot);
            window.clearInterval(closeCheck);
            window.removeEventListener("focus", checkClosed);
            doc.removeEventListener("keydown", onKey);
            opened.removeEventListener("pagehide", onHide);
            setPopup(null);
            if (!opened.closed)
                opened.close();
        };
    }, [wantsWindow, instance, windowTitle, close]);
    useEffect(() => {
        if (popup)
            applyPortalTheme(popup.document.documentElement, portal);
    }, [popup, portal]);
    const inWindow = wantsWindow && popup !== null;
    const asFloat = floating || (wantsWindow && popup === null);
    // Show / hide the native <dialog>
    useEffect(() => {
        const dialog = ref.current; // the <dialog> is always rendered
        if (!open) {
            if (dialog.open)
                dialog.close();
            return undefined;
        }
        if (!dialog.open) {
            if (asFloat || inWindow)
                dialog.show();
            else
                dialog.showModal();
            leaveInfoTip(dialog);
        }
        return () => {
            if (dialog.open)
                dialog.close();
        };
    }, [open, asFloat, inWindow, id, exempt]);
    // Ein Wechsel der Darstellung lässt die Reihenfolge der geöffneten Dialoge bestehen.
    useEffect(() => {
        if (!open || exempt)
            return undefined;
        dispatch(dialogOpened({ id: instance }));
        const unsubscribe = store.subscribe(() => {
            if (selectReactLib(store.getState()).dialogs.openIds.includes(instance))
                return;
            unsubscribe();
            close();
        });
        return () => {
            unsubscribe();
            dispatch(dialogClosed({ id: instance }));
        };
    }, [open, exempt, instance, dispatch, store, close]);
    useFloating(id, asFloat, ref);
    const onCancel = (event) => {
        event.preventDefault();
        if (!blockEscape)
            close();
    };
    useEffect(() => {
        if (!asFloat)
            return undefined;
        const onKey = (event) => {
            if (event.key !== "Escape" ||
                event.defaultPrevented ||
                blockEscape ||
                !ref.current?.open ||
                document.querySelector("dialog:modal")) {
                return;
            }
            const currentLayer = Number(ref.current.style.zIndex);
            const floatingDialogs = document.querySelectorAll("dialog.floating[open]");
            const covered = Array.from(floatingDialogs).some((dialog) => Number(dialog.style.zIndex) > currentLayer);
            if (covered)
                return;
            event.preventDefault();
            close();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [asFloat, blockEscape, close]);
    const onPointerDown = (event) => {
        const dialog = ref.current;
        if (!asFloat || !dialog || event.button !== 0)
            return;
        dialog.style.zIndex = String(++topLayer);
        const rect = dialog.getBoundingClientRect();
        const target = event.target;
        if (target.closest("button, input, select, textarea, a, label, summary") ||
            event.clientY - rect.top > TITLE_STRIP ||
            event.clientX > rect.left + dialog.clientWidth)
            return;
        const grabX = event.clientX - rect.left;
        const grabY = event.clientY - rect.top;
        dialog.setPointerCapture(event.pointerId);
        const drag = (move) => moveTo(dialog, move.clientX - grabX, move.clientY - grabY);
        const drop = () => {
            dialog.removeEventListener("pointermove", drag);
            dialog.removeEventListener("pointerup", drop);
            remember(dialog);
            saveDialogBox(store, id, dialog);
        };
        dialog.addEventListener("pointermove", drag);
        dialog.addEventListener("pointerup", drop);
    };
    const element = (_jsxs("dialog", { ref: ref, id: instance, "data-dialog-id": instanceId ? id : undefined, className: [className, asFloat ? "floating" : "", inWindow ? "in-window" : ""]
            .filter(Boolean)
            .join(" "), "aria-labelledby": labelledBy, "aria-describedby": describedBy, "data-window-title": windowTitle, onCancel: onCancel, onFocus: () => {
            if (asFloat && ref.current?.style.zIndex)
                ref.current.style.zIndex = String(++topLayer);
        }, onPointerDown: onPointerDown, children: [open ? children : null, open && !inWindow && !blockEscape ? (_jsx("button", { type: "button", className: "dialog-close", "aria-label": "Schlie\u00DFen", title: "Schlie\u00DFen", onClick: close, children: "\u2715" })) : null] }));
    // Das Portal hält Dialoge aus den Stapelkontexten von Kopfzeilen und anderen Auslösern heraus.
    return createPortal(element, inWindow && popup ? popup.document.body : document.body);
}
