import { useWindowDimensions } from "react-native";

/** From this system text size on, a text that usually fits on one line may take more of them. */
const LARGE_FROM = 1.3;

/** For `numberOfLines`: short labels stay on one line, until the user's text size would cut them off. */
export const useLineLimit = (): number => (useWindowDimensions().fontScale >= LARGE_FROM ? 3 : 1);
