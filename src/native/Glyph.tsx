import type { ReactElement } from "react";

import { useNativeUi, type NativeIconName } from "./ui.js";

/** A name from the app's icon set, or an own element. */
export type NativeIcon = NativeIconName | ReactElement;

/** Draws a name with the app's `Icon` in the colour of the part around it; an element stays as it is. */
export function Glyph({ icon, size, color }: { icon: NativeIcon; size: number; color: string }) {
  const { Icon } = useNativeUi();
  return typeof icon === "string" ? <Icon name={icon as NativeIconName} size={size} color={color} /> : icon;
}
