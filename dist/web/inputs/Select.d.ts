import type { SelectHTMLAttributes } from "react";
import type { SelectContract } from "../../shared/contracts.js";
type Props<T extends string> = Omit<SelectHTMLAttributes<HTMLSelectElement>, "children" | "defaultValue" | "multiple" | "onChange" | "value"> & SelectContract<T>;
/** Native select with the lib look; use inside `Float` for a floating label, otherwise `label` is the accessible name. */
export declare function Select<T extends string>({ id, label, value, onChange, options, className, ...attributes }: Props<T>): import("react").JSX.Element;
export {};
