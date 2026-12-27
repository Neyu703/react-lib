import type { ReactNode } from "react";
import { type NumberTextProps } from "./text.js";
type PriceDropProps = {
    /** The former price, struck through. */
    before: number;
    value: number;
    currency?: string;
    locale?: string;
    className?: string;
};
/** A reduced price next to the former one. Without a reduction only the price is shown. */
export declare function PriceDrop({ before, value, currency, locale, className }: PriceDropProps): import("react").JSX.Element;
type DeltaBadgeProps = NumberTextProps & {
    value: number;
    /** Change as a share: 0.12 is 12 % more. */
    delta: number;
    /** Which way is good news; costs and errors are better `down`. */
    good?: "up" | "down";
    className?: string;
};
/** A key figure with its change below. Arrow and sign carry the direction, the colour only judges it. */
export declare function DeltaBadge({ value, delta, good, format, locale, className }: DeltaBadgeProps): import("react").JSX.Element;
type RatingProps = {
    value: number;
    /** Number of stars. */
    max?: number;
    /** Accessible name in front of „3,2 von 5“. */
    label?: string;
    locale?: string;
    className?: string;
};
/** An average rating as a number and stars, which fill up to the exact share. Shows only, it takes no input. */
export declare function Rating({ value, max, label, locale, className }: RatingProps): import("react").JSX.Element;
type LikeButtonProps = {
    liked: boolean;
    /** Includes the user's own like. */
    count: number;
    onToggle: (liked: boolean) => void;
    label?: string;
    disabled?: boolean;
    locale?: string;
    className?: string;
};
/** A heart that toggles, with its count. Pairs with `useOptimistic`. */
export declare function LikeButton({ liked, count, onToggle, label, disabled, locale, className, }: LikeButtonProps): import("react").JSX.Element;
type CountBadgeProps = {
    count: number;
    /** Accessible text, e.g. „3 neue Nachrichten“. */
    label: string;
    /** Larger counts are written as „99+“. */
    max?: number;
    /** What the badge sits on, e.g. an icon. */
    children: ReactNode;
    className?: string;
};
/** A count on the corner of an icon. It is gone at zero and pops when the count changes. */
export declare function CountBadge({ count, label, max, children, className }: CountBadgeProps): import("react").JSX.Element;
export {};
