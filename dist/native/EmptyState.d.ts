import type { EmptyStateContract } from "../shared/contracts.js";
import { type NativeIcon } from "./Glyph.js";
/** Fills a list or page that has nothing to show yet, and offers the next step. */
export declare function EmptyState({ title, children, icon, action, level }: Omit<EmptyStateContract, "icon"> & {
    icon?: NativeIcon;
}): import("react").JSX.Element;
