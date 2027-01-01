import type { ReactNode } from "react";
import { PanelIcon } from "../display/icons.js";

type Props = {
  /** Accessible name of the navigation. */
  label: string;
  /** Collapsed: only the icons are shown. The app owns this state (and may persist it). */
  collapsed: boolean;
  onToggle: () => void;
  /** Visible text of the toggle while expanded. */
  toggleText?: string;
  /** Tooltip and accessible name of the toggle while expanded. */
  collapseLabel?: string;
  /** Tooltip and accessible name of the toggle while collapsed. */
  expandLabel?: string;
  className?: string;
  /** The navigation itself, normally `<Tabs orientation="vertical" … />` with an `icon` per tab. */
  children: ReactNode;
};

/**
 * A collapsible side navigation: a toggle on top and the navigation below. Collapsed, it shrinks to the icons
 * (the labels of `Tabs` vanish); below 640px it always shows the icon-only form. The state lives in the app.
 */
export function Sidebar({
  label,
  collapsed,
  onToggle,
  toggleText = "Einklappen",
  collapseLabel = "Seitenleiste einklappen",
  expandLabel = "Seitenleiste ausklappen",
  className,
  children,
}: Props) {
  const toggleLabel = collapsed ? expandLabel : collapseLabel;
  return (
    <nav
      className={["sidebar", collapsed ? "sidebar-collapsed" : "", className ?? ""].filter(Boolean).join(" ")}
      aria-label={label}
    >
      <button
        type="button"
        className="sidebar-toggle"
        aria-expanded={!collapsed}
        aria-label={toggleLabel}
        title={toggleLabel}
        onClick={onToggle}
      >
        <PanelIcon />
        <span>{toggleText}</span>
      </button>
      {children}
    </nav>
  );
}
