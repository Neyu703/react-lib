import { type NumberTextProps } from "./text.js";
export type DotNumberVariant = "dots" | "segments" | "particles";
type Props = NumberTextProps & {
    value: number;
    variant?: DotNumberVariant;
    className?: string;
};
/**
 * A number made of lights: a dot matrix, seven segments or a cloud of particles that regroups. Only digits, minus,
 * point and comma can be drawn, so `format` should not add a unit. Sized by the font size around it.
 */
export declare function DotNumber({ value, variant, format, locale, className }: Props): import("react").JSX.Element;
export {};
