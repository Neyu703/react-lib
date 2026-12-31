import { type DimensionValue } from "react-native";
import type { LoadingContract } from "../shared/contracts.js";
/** One placeholder block, sized like the content it stands for. Screen readers skip it; `Loading` speaks for it. */
export declare function Skeleton({ width, height, radius, circle, }: {
    width?: DimensionValue;
    height?: DimensionValue;
    radius?: number;
    /** A round block (avatar, status dot); a `width` in pixels alone is enough. */
    circle?: boolean;
}): import("react").JSX.Element;
/** Lines of text; the last one is shorter, like the end of a paragraph. */
export declare function SkeletonLines({ lines, lastWidth }: {
    lines?: number;
    lastWidth?: DimensionValue;
}): import("react").JSX.Element;
/** Blocks for a list or a row of cards: `columns` blocks per row, `rows` rows. */
export declare function SkeletonGrid({ rows, columns, cellHeight }: {
    rows?: number;
    columns?: number;
    cellHeight?: DimensionValue;
}): import("react").JSX.Element;
/** Shows `fallback` (default: three lines) while `loading`, announced as busy, and the children afterwards. */
export declare function Loading({ loading, fallback, label, children }: LoadingContract): import("react").JSX.Element;
