export type RelayAgent = {
    name: string;
    note?: string;
};
export type AgentRelayProps = {
    label: string;
    agents: RelayAgent[];
    /** Index of the agent at work; the number of agents once all are through. */
    active: number;
    className?: string;
};
/** The hand-over from one agent to the next: a baton travels down the line. */
export declare function AgentRelay({ label, agents, active, className }: AgentRelayProps): import("react").JSX.Element;
