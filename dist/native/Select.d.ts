import type { SelectContract } from "../shared/contracts.js";
/** A field that names what is chosen and opens the list of options in a `Sheet`. */
export declare function Select<T extends string>({ id, label, value, onChange, options, disabled, scale, closeLabel, }: SelectContract<T> & {
    scale?: number;
    closeLabel?: string;
}): import("react").JSX.Element;
