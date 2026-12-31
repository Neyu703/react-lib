import { type ComponentType } from "react";
/** Every colour the native parts paint with; the names follow the tokens of the web styles. */
export interface NativeColors {
    bgGrouped: string;
    bgCard: string;
    /** A bar or panel lying on a card. */
    bgRaised: string;
    bgField: string;
    label: string;
    labelSecondary: string;
    labelTertiary: string;
    placeholder: string;
    separator: string;
    /** Outline of fields and floating bars. */
    separatorStrong: string;
    tint: string;
    onTint: string;
    /** The tint as text or icon, where it may need more contrast than as a surface. */
    tintLabel: string;
    tintSoft: string;
    /** Surface of a locked primary button; without it the button fades. */
    tintDisabled?: string;
    green: string;
    orange: string;
    red: string;
    overlay: string;
}
/** Icons the parts themselves need. An app's `Icon` draws them in its own set. */
export type SystemIcon = "clear" | "close" | "search" | "expand" | "open" | "check" | "info" | "ok" | "warning" | "error";
/**
 * The names an app's own `Icon` knows. Extend it for checked names:
 * `declare module "@neyu703/react-lib/native" { interface IconNames extends Record<MyIcons, true> {} }`
 */
export interface IconNames {
}
export type NativeIconName = [keyof IconNames] extends [never] ? string : SystemIcon | keyof IconNames;
export interface NativeIconProps {
    name: NativeIconName;
    size: number;
    color: string;
}
/** Words the parts bring themselves, for an app in another language. A prop such as `closeLabel` wins over them. */
export interface NativeTexts {
    close: string;
    clearSearch: string;
    undo: string;
    loading: string;
    /** The buttons of a `Stepper`. */
    less: string;
    more: string;
    /** The title row of a `Collapsible` without a plain text. */
    fold: string;
    clearSelection: string;
}
export interface NativeUi {
    /** Pass the same object until a colour changes: styles are built once per object. */
    colors: NativeColors;
    /** Draws an icon by name. It must hide itself from screen readers. */
    Icon: ComponentType<NativeIconProps>;
    /** Room the system bar takes at the lower edge, which a `Sheet` keeps clear. */
    bottomInset: number;
    texts: NativeTexts;
}
/** Hands the app's look to all native parts, at the start and again whenever it changes. Names left out keep their value. */
export declare function configureNativeUi({ texts, ...next }: Partial<Omit<NativeUi, "texts">> & {
    texts?: Partial<NativeTexts>;
}): void;
/** The look the app has set with `configureNativeUi`, for own parts that belong with the lib's. */
export declare const useNativeUi: () => NativeUi;
/**
 * A hook with the style sheet for the current colours. It is built once per colour object and shared: a long list holds
 * hundreds of parts that ask for it.
 */
export declare function nativeStyles<Styles>(make: (colors: NativeColors) => Styles): () => Styles;
