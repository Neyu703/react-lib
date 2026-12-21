import { jsx as _jsx } from "react/jsx-runtime";
import { useCallback, useEffect } from "react";
import { useReactLibDispatch } from "../../core/hooks.js";
import { Notice } from "./Notice.js";
/** Renders a list of messages in order; renders nothing while the list is empty. */
export function NoticeStack({ items, dismissAction, className }) {
    const dispatch = useReactLibDispatch();
    const dismiss = useCallback((id) => {
        dispatch(dismissAction(id));
    }, [dispatch, dismissAction]);
    if (items.length === 0)
        return null;
    return (_jsx("div", { className: ["notice-stack", className ?? ""].filter(Boolean).join(" "), children: items.map((item) => (_jsx(TimedNotice, { item: item, onDismiss: dismiss }, item.id))) }));
}
/** One message; with `autoHideMs` it calls `onDismiss` after that time and cancels the timer when it leaves. */
function TimedNotice({ item, onDismiss }) {
    const { id, autoHideMs } = item;
    useEffect(() => {
        if (autoHideMs === undefined)
            return undefined;
        const timer = setTimeout(() => {
            onDismiss(id);
        }, autoHideMs);
        return () => {
            clearTimeout(timer);
        };
    }, [id, autoHideMs, onDismiss]);
    return (_jsx(Notice, { tone: item.kind, onDismiss: () => onDismiss(id), children: item.text }));
}
