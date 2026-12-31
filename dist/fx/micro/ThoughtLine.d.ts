export type ThoughtLineProps = {
    /** The steps so far, the last one is the current. */
    steps: string[];
    /** While true the current step shimmers and the seconds count up. */
    thinking: boolean;
    doneLabel?: (seconds: number) => string;
    className?: string;
};
/** One line that tells what an assistant is thinking about; it opens to show the whole way. */
export declare function ThoughtLine({ steps, thinking, doneLabel, className }: ThoughtLineProps): import("react").JSX.Element;
