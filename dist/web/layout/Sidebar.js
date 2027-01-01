import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { PanelIcon } from "../display/icons.js";
/**
 * A collapsible side navigation: a toggle on top and the navigation below. Collapsed, it shrinks to the icons
 * (the labels of `Tabs` vanish); below 640px it always shows the icon-only form. The state lives in the app.
 */
export function Sidebar({ label, collapsed, onToggle, toggleText = "Einklappen", collapseLabel = "Seitenleiste einklappen", expandLabel = "Seitenleiste ausklappen", className, children, }) {
    const toggleLabel = collapsed ? expandLabel : collapseLabel;
    return (_jsxs("nav", { className: ["sidebar", collapsed ? "sidebar-collapsed" : "", className ?? ""].filter(Boolean).join(" "), "aria-label": label, children: [_jsxs("button", { type: "button", className: "sidebar-toggle", "aria-expanded": !collapsed, "aria-label": toggleLabel, title: toggleLabel, onClick: onToggle, children: [_jsx(PanelIcon, {}), _jsx("span", { children: toggleText })] }), children] }));
}
