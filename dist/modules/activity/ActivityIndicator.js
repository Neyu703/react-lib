import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useReactLibSelector } from "../../core/hooks.js";
import { useNow } from "../../shared/useNow.js";
/** Names the newest running task with its seconds and how many others run; renders nothing while no task runs. */
export function ActivityIndicator() {
    const tasks = useReactLibSelector((state) => state.activity.tasks);
    const now = useNow(tasks.length > 0 ? 1000 : null);
    const newest = tasks[tasks.length - 1];
    if (!newest)
        return null;
    const seconds = Math.floor((now - newest.since) / 1000);
    const others = tasks.length > 1 ? ` (+${tasks.length - 1} weitere)` : "";
    const slow = newest.slow ? " (antwortet langsam)" : "";
    return (_jsxs("span", { className: "activity-indicator", role: "status", children: [`${newest.label} … `, _jsx("span", { "aria-hidden": "true", children: `${seconds} s` }), `${slow}${others}`] }));
}
