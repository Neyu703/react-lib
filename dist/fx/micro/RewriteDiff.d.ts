export type RewriteDiffProps = {
    before: string;
    after: string;
    /** pending: the changes are marked. accepted or rejected: only that text is left. */
    state?: "pending" | "accepted" | "rejected";
    onAccept?: () => void;
    onReject?: () => void;
    acceptLabel?: string;
    rejectLabel?: string;
    className?: string;
};
/** A suggested rewrite, word by word: old words are struck, new ones light up, then one side wins. */
export declare function RewriteDiff({ before, after, state, onAccept, onReject, acceptLabel, rejectLabel, className, }: RewriteDiffProps): import("react").JSX.Element;
