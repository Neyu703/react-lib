import { useWindowDimensions } from "react-native";

/** From this system text size on, short texts no longer fit on one line or beside each other. */
const LARGE_FROM = 1.3;

/** `lineLimit` is for `numberOfLines`: short labels stay on one line, until the user's text size would cut them off. */
export function useTextSize(): { isLarge: boolean; lineLimit: number } {
  const isLarge = useWindowDimensions().fontScale >= LARGE_FROM;
  return { isLarge, lineLimit: isLarge ? 3 : 1 };
}

export const useLineLimit = (): number => useTextSize().lineLimit;
