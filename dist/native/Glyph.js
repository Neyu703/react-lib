import { jsx as _jsx } from "react/jsx-runtime";
import { useNativeUi } from "./ui.js";
/** Draws a name with the app's `Icon` in the colour of the part around it; an element stays as it is. */
export function Glyph({ icon, size, color }) {
    const { Icon } = useNativeUi();
    return typeof icon === "string" ? _jsx(Icon, { name: icon, size: size, color: color }) : icon;
}
