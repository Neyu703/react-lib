import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { classes } from "../motion.js";
/** The hand-over from one agent to the next: a baton travels down the line. */
export function AgentRelay({ label, agents, active, className }) {
    const at = Math.min(agents.length, Math.max(0, active));
    const done = at === agents.length;
    return (_jsxs("ol", { className: classes("fx-relay", className), "aria-label": label, "data-done": done || undefined, style: { "--fx-at": Math.min(at, agents.length - 1), "--fx-count": agents.length }, children: [agents.map((agent, index) => (_jsxs("li", { "data-state": index < at ? "done" : index === at ? "active" : "waiting", "aria-current": index === at ? "step" : undefined, children: [_jsx("span", { className: "fx-relay-dot", "aria-hidden": "true", children: index < at ? "✓" : agent.name.slice(0, 1) }), _jsx("b", { children: agent.name }), agent.note ? _jsx("small", { children: agent.note }) : null] }, agent.name))), agents.length ? _jsx("li", { className: "fx-relay-baton", "aria-hidden": "true" }) : null] }));
}
