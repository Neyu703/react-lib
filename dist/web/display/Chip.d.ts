import type { ChipContract } from "../../shared/contracts.js";
/** Something picked, such as an active filter; pressing it takes it away. */
export declare function Chip({ children, removeLabel, onRemove, className }: ChipContract & {
    className?: string;
}): import("react").JSX.Element;
