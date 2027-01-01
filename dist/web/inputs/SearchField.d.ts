import type { SearchFieldContract } from "../../shared/contracts.js";
type Props = SearchFieldContract & {
    className?: string;
};
export declare function SearchField({ id, label, value, onChange, placeholder, clearLabel, className }: Props): import("react").JSX.Element;
export {};
