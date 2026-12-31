import type { CSSProperties } from "react";

import { classes } from "../motion.js";

export type RelayAgent = { name: string; note?: string };

export type AgentRelayProps = {
  label: string;
  agents: RelayAgent[];
  /** Index of the agent at work; the number of agents once all are through. */
  active: number;
  className?: string;
};

/** The hand-over from one agent to the next: a baton travels down the line. */
export function AgentRelay({ label, agents, active, className }: AgentRelayProps) {
  const at = Math.min(agents.length, Math.max(0, active));
  const done = at === agents.length;
  return (
    <ol
      className={classes("fx-relay", className)}
      aria-label={label}
      data-done={done || undefined}
      style={{ "--fx-at": Math.min(at, agents.length - 1), "--fx-count": agents.length } as CSSProperties}
    >
      {agents.map((agent, index) => (
        <li key={agent.name} data-state={index < at ? "done" : index === at ? "active" : "waiting"} aria-current={index === at ? "step" : undefined}>
          <span className="fx-relay-dot" aria-hidden="true">
            {index < at ? "✓" : agent.name.slice(0, 1)}
          </span>
          <b>{agent.name}</b>
          {agent.note ? <small>{agent.note}</small> : null}
        </li>
      ))}
      {agents.length ? <li className="fx-relay-baton" aria-hidden="true" /> : null}
    </ol>
  );
}
