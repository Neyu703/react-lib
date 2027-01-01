import { useWindowDimensions } from "react-native";

/** From this system text size on, short texts no longer fit on one line or beside each other. */
const LARGE_FROM = 1.3;

export const useIsLargeText = (): boolean => useWindowDimensions().fontScale >= LARGE_FROM;

/** For `numberOfLines`: short labels stay on one line, until the user's text size would cut them off. */
export const useLineLimit = (): number => (useIsLargeText() ? 3 : 1);
