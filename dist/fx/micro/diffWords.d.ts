export type DiffPart = {
    kind: "same" | "gone" | "new";
    text: string;
};
/** Word diff by the longest common subsequence. Words keep their trailing space. */
export declare function diffWords(before: string, after: string): DiffPart[];
