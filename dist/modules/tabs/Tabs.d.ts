import type { TabItem, TabsProps } from "./types.js";
/** The active tab id of `group`, or `fallback` until a tab was picked. */
export declare const useActiveTab: (group: string, fallback: string) => string;
/** The tab that is really shown for the `requested` id: that tab when it exists and is enabled, else the first enabled one ("" without any).
 *  The bar and the content next to it must use the same answer, so the content does not show a tab that is hidden or locked. */
export declare function effectiveTab(tabs: TabItem[], requested: string): string;
/** Like `useActiveTab`, but resolved against `tabs`: the id of the tab the bar of `group` actually shows. Nothing is written to the store. */
export declare const useEffectiveTab: (group: string, tabs: TabItem[], defaultTab?: string) => string;
/** A tab bar that keeps its selection in the store (`tabs` slice); read it elsewhere with `useActiveTab`. */
export declare function Tabs({ group, tabs, defaultTab, label, orientation, className, variant, slide, activeTab, onTabChange }: TabsProps): import("react").JSX.Element;
