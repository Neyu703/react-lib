import type { ReactNode } from "react";
export interface TabItem {
    id: string;
    label: string;
    /** Optionales Symbol vor der Beschriftung, etwa für eine eingeklappte Seitenleiste. */
    icon?: ReactNode;
    /** Deaktivierte Tabs bleiben sichtbar. */
    disabled?: boolean;
    /** Hinweis zur Verwendung oder zum Grund für die Sperre. */
    title?: string;
    /** Optional count or marker shown after the label. */
    badge?: ReactNode;
}
export interface TabsProps {
    /** Name of the tab group; the active tab is stored under it, so several bars can coexist. */
    group: string;
    tabs: TabItem[];
    /** Active tab until the user picks one; defaults to the first tab. */
    defaultTab?: string;
    /** Accessible name of the tab bar. */
    label: string;
    orientation?: "horizontal" | "vertical";
    className?: string;
    /** `folder`: the active tab is a surface that flows into the panel below (`.tabs-panel`) and glides between the tabs. Horizontal bars only. */
    variant?: "line" | "folder";
    /** The mark under the active tab glides to the next one; `elastic`: it stretches to the new tab first and then
     *  pulls itself together. Horizontal bars only; folder tabs always glide. */
    slide?: boolean | "elastic";
    /** Auswahl einer bereits von der App gesteuerten Navigation. */
    activeTab?: string;
    onTabChange?: (id: string) => void;
}
