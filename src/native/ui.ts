import { useSyncExternalStore, type ComponentType } from "react";

import { CLEAR_SEARCH, CLEAR_SELECTION, CLOSE, FOLD, LESS, LOADING, MORE, UNDO } from "../shared/defaults.js";
import { FallbackIcon } from "./FallbackIcon.js";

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
export interface IconNames {}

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

/** The palette "Blue" in dark, until the app sets its own. Spelled out, so that no app ships palettes it does not use. */
const STARTING_COLORS: NativeColors = {
  bgGrouped: "#0f1420",
  bgCard: "#171e2d",
  bgRaised: "#0f1420",
  bgField: "#171e2d",
  label: "#e6ebf5",
  labelSecondary: "#93a0ba",
  labelTertiary: "#93a0ba",
  placeholder: "#93a0ba",
  separator: "#263049",
  separatorStrong: "#263049",
  tint: "#5b8cff",
  onTint: "#0b1020",
  tintLabel: "#5b8cff",
  tintSoft: "#1c2a4d",
  green: "#4cc98a",
  orange: "#f0b04a",
  red: "#ff7a76",
  overlay: "rgba(0,0,0,0.5)",
};

let ui: NativeUi = {
  colors: STARTING_COLORS,
  Icon: FallbackIcon,
  bottomInset: 0,
  texts: {
    close: CLOSE,
    clearSearch: CLEAR_SEARCH,
    undo: UNDO,
    loading: LOADING,
    less: LESS,
    more: MORE,
    fold: FOLD,
    clearSelection: CLEAR_SELECTION,
  },
};
const listeners = new Set<() => void>();

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const currentUi = (): NativeUi => ui;

/** Hands the app's look to all native parts, at the start and again whenever it changes. Names left out keep their value. */
export function configureNativeUi({ texts, ...next }: Partial<Omit<NativeUi, "texts">> & { texts?: Partial<NativeTexts> }): void {
  ui = { ...ui, ...next, texts: { ...ui.texts, ...texts } };
  listeners.forEach((listener) => listener());
}

/** The look the app has set with `configureNativeUi`, for own parts that belong with the lib's. */
export const useNativeUi = (): NativeUi => useSyncExternalStore(subscribe, currentUi, currentUi);

/**
 * A hook with the style sheet for the current colours. It is built once per colour object and shared: a long list holds
 * hundreds of parts that ask for it.
 */
export function nativeStyles<Styles>(make: (colors: NativeColors) => Styles): () => Styles {
  const built = new WeakMap<NativeColors, Styles>();
  return () => {
    const { colors } = useNativeUi();
    let styles = built.get(colors);
    if (!styles) built.set(colors, (styles = make(colors)));
    return styles;
  };
}
