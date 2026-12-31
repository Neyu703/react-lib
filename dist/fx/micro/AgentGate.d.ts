import { type ReactNode } from "react";
export type AgentGateProps = {
    /** What the agent wants to do. */
    title: string;
    /** The command, path or other detail to check before allowing it. */
    detail?: ReactNode;
    state: "asking" | "allowed" | "denied";
    onAllow: () => void;
    onDeny: () => void;
    /** Shows a third button that also remembers the answer. */
    onAlways?: () => void;
    texts?: Partial<typeof TEXTS>;
    className?: string;
};
declare const TEXTS: {
    allow: string;
    always: string;
    deny: string;
    allowed: string;
    denied: string;
};
/** The question before an agent acts: what, the detail, and the answer. Once answered it folds to one line. */
export declare function AgentGate({ title, detail, state, onAllow, onDeny, onAlways, texts, className }: AgentGateProps): import("react").JSX.Element;
export {};
