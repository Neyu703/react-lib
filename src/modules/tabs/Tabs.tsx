import { type KeyboardEvent, useRef } from "react";
import { useReactLibDispatch, useReactLibSelector } from "../../core/hooks.js";
import { tabSelected } from "./slice.js";
import { useTabIndicator } from "./useTabIndicator.js";
import type { TabItem, TabsProps } from "./types.js";

/** The active tab id of `group`, or `fallback` until a tab was picked. */
export const useActiveTab = (group: string, fallback: string): string =>
  useReactLibSelector((state) => state.tabs.active[group] ?? fallback);

/** The tab that is really shown for the `requested` id: that tab when it exists and is enabled, else the first enabled one ("" without any).
 *  The bar and the content next to it must use the same answer, so the content does not show a tab that is hidden or locked. */
export function effectiveTab(tabs: TabItem[], requested: string): string {
  return tabs.some((tab) => tab.id === requested && !tab.disabled) ? requested : (tabs.find((tab) => !tab.disabled)?.id ?? "");
}

/** Like `useActiveTab`, but resolved against `tabs`: the id of the tab the bar of `group` actually shows. Nothing is written to the store. */
export const useEffectiveTab = (group: string, tabs: TabItem[], defaultTab?: string): string =>
  effectiveTab(tabs, useActiveTab(group, defaultTab ?? effectiveTab(tabs, "")));

/** Index of the tab a navigation key moves to; undefined for any other key. */
function targetIndex(key: string, index: number, count: number, vertical: boolean): number | undefined {
  if (key === (vertical ? "ArrowDown" : "ArrowRight")) return (index + 1) % count;
  if (key === (vertical ? "ArrowUp" : "ArrowLeft")) return (index - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return undefined;
}

/** A tab bar that keeps its selection in the store (`tabs` slice); read it elsewhere with `useActiveTab`. */
export function Tabs({ group, tabs, defaultTab, label, orientation = "horizontal", className, variant = "line", slide = false, activeTab, onTabChange }: TabsProps) {
  const dispatch = useReactLibDispatch();
  const storedActive = useActiveTab(group, defaultTab ?? effectiveTab(tabs, ""));
  const active = effectiveTab(tabs, activeTab ?? storedActive);
  const horizontal = orientation === "horizontal";
  const folder = horizontal && variant === "folder";
  // folder tabs always glide, the underline only on request
  const sliding = horizontal && (slide !== false || folder);
  const elastic = sliding && slide === "elastic";
  const list = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  useTabIndicator(list, indicator, sliding, elastic, JSON.stringify([variant, tabs.map((tab) => tab.id)]));
  const select = (id: string): void => {
    if (activeTab === undefined) dispatch(tabSelected({ group, tab: id }));
    onTabChange?.(id);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    const buttons = Array.from(event.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>(
      'button[role="tab"]:not([aria-disabled="true"])',
    ));
    const index = buttons.indexOf(event.currentTarget);
    if (index === -1) return;
    const target = targetIndex(event.key, index, buttons.length, orientation === "vertical");
    if (target === undefined) return;
    event.preventDefault();
    const button = buttons[target]!;
    select(button.dataset.tab!);
    button.focus();
  };

  return (
    <div
      ref={list}
      role="tablist"
      aria-label={label}
      aria-orientation={orientation}
      className={["tabs", folder ? "tabs-folder" : "", sliding ? "tabs-slide" : "", elastic ? "tabs-elastic" : "", className ?? ""]
        .filter(Boolean)
        .join(" ")}
    >
      {tabs.map((tab) => {
        const selected = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${group}-${tab.id}`}
            data-tab={tab.id}
            aria-selected={selected}
            aria-disabled={tab.disabled || undefined}
            tabIndex={selected ? 0 : -1}
            className="tab"
            title={tab.title}
            onClick={() => { if (!tab.disabled) select(tab.id); }}
            onKeyDown={onKeyDown}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge === undefined ? null : <span className="tab-badge">{tab.badge}</span>}
          </button>
        );
      })}
      {sliding ? <span ref={indicator} className="tabs-indicator" aria-hidden="true" /> : null}
    </div>
  );
}
