import type { ReactNode } from "react";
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
export declare function Sidebar({ label, collapsed, onToggle, toggleText, collapseLabel, expandLabel, className, children, }: Props): import("react").JSX.Element;
export {};
