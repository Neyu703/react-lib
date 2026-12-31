/** Word diff by the longest common subsequence. Words keep their trailing space. */
export function diffWords(before, after) {
    const split = (text) => text.match(/\S+\s*|\s+/g) ?? [];
    const old = split(before);
    const next = split(after);
    const key = (word) => word.trimEnd();
    // common[i][j]: length of the common subsequence of old from i and next from j
    const common = Array.from({ length: old.length + 1 }, () => new Array(next.length + 1).fill(0));
    for (let i = old.length - 1; i >= 0; i--) {
        for (let j = next.length - 1; j >= 0; j--) {
            common[i][j] = key(old[i]) === key(next[j]) ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
        }
    }
    const parts = [];
    const add = (kind, text) => {
        const last = parts[parts.length - 1];
        if (last?.kind === kind)
            last.text += text;
        else
            parts.push({ kind, text });
    };
    let i = 0;
    let j = 0;
    while (i < old.length || j < next.length) {
        if (i < old.length && j < next.length && key(old[i]) === key(next[j])) {
            add("same", next[j++]);
            i++;
        }
        else if (i < old.length && (j === next.length || common[i + 1][j] >= common[i][j + 1]))
            add("gone", old[i++]);
        else
            add("new", next[j++]);
    }
    return parts;
}
