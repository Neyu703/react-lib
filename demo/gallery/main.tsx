// Searchable catalogue of everything the lib exports. Build: pnpm gallery
import { StrictMode, useEffect, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";

import * as lib from "../../src/index.js";
import * as fxAnimation from "../../src/fx/animation/index.js";
import * as fxComponents from "../../src/fx/components/index.js";
import * as fxMicro from "../../src/fx/micro/index.js";
import * as fxText from "../../src/fx/text/index.js";
import type { Group } from "../effects/block.js";
import { animation } from "../effects/groups/animation.js";
import { backgrounds } from "../effects/groups/backgrounds.js";
import { components } from "../effects/groups/components.js";
import { micro } from "../effects/groups/micro.js";
import { text } from "../effects/groups/text.js";
import { CATALOG, type Module } from "./catalog.js";
import { EXAMPLES } from "./examples.js";
import { NATIVE_EXAMPLES, useNativePalette } from "./nativeExamples.js";
import { platformsOf } from "./platforms.js";
import { modeSet, store, useGalleryDispatch, useGallerySelector } from "./store.js";

declare const __API__: Record<string, string>;
declare const __NATIVE_API__: Record<string, string>;

const PACKAGE = "@neyu703/react-lib";
const NAV = "gallery";

type Card = {
  id: string;
  title: string;
  note: string;
  names: string[];
  module: Module;
  render?: () => ReactNode;
  native?: () => ReactNode;
  wide?: boolean;
};

type Section = { title: string; cards: Card[] };

const fromCatalog: Section[] = CATALOG.map(({ title, entries }) => ({
  title,
  cards: entries.map((entry) => ({ ...entry, title: entry.id, render: EXAMPLES[entry.id], native: NATIVE_EXAMPLES[entry.id] })),
}));

/** The effect demo's blocks as cards; exports without a block are listed on one more card, so none is missing. */
function effects(group: Group, exports: object, module: Module = ""): Section {
  const names = Object.keys(exports);
  const cards: Card[] = group.blocks.map((block) => {
    const first = block.name.split(" ")[0]!;
    return {
      id: `${group.title}-${block.name}`,
      title: block.name,
      note: block.note,
      names: module ? ["ShaderBackground"] : names.includes(first) ? [first] : [],
      module,
      render: block.render,
      wide: block.wide,
    };
  });
  const rest = names.filter((name) => !cards.some((card) => card.names.includes(name)));
  if (rest.length) cards.push({ id: `${group.title}-rest`, title: "Weitere Exporte", note: "Ohne eigenes Beispiel.", names: rest, module: "" });
  return { title: `Effekte: ${group.title}`, cards };
}

const SECTIONS: Section[] = [
  ...fromCatalog,
  effects(text, fxText),
  effects(animation, fxAnimation),
  effects(components, fxComponents),
  effects(micro, fxMicro),
  effects(backgrounds, {}, "/backgrounds"),
];

const importLine = ({ names, module }: Card): string => `import { ${names[0]} } from "${PACKAGE}${module}";`;

/** Mounts its example only near the viewport, so the page stays fast with hundreds of them. */
function CardView({ card }: { card: Card }) {
  const [near, setNear] = useState(false);
  const [run, setRun] = useState(0);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => setNear(entries.some((entry) => entry.isIntersecting)), {
      rootMargin: "200px",
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const platforms = platformsOf(card.names, card.module);
  const api = card.names.map((name) => __API__[name]).filter(Boolean);
  const nativeApi = platforms === "web" ? [] : card.names.map((name) => __NATIVE_API__[name]).filter(Boolean);
  return (
    <section ref={ref} id={card.id.replaceAll(" ", "-")} className={card.wide ? "wide" : undefined}>
      <header>
        <h3>{card.title}</h3>
        <span className="platform" data-platform={platforms}>
          {PLATFORM_TEXT[platforms]}
        </span>
        {(card.render || card.native) && <lib.IconButton icon="refresh" label={`${card.title} neu starten`} onClick={() => setRun(run + 1)} />}
      </header>
      <p>{card.note}</p>
      {card.render && (
        <div className="stage" key={run}>
          {near && card.render()}
        </div>
      )}
      {card.native && (
        <div className="stage native" key={`native${run}`}>
          {card.render && <small>React Native</small>}
          {near && <div className="fill">{card.native()}</div>}
        </div>
      )}
      {card.names.length > 0 && (
        <div className="use">
          <code tabIndex={0}>{importLine(card)}</code>
          <lib.CopyButton text={importLine(card)} size="small" />
        </div>
      )}
      {card.names.length > 1 && <p className="also">Dazu: {card.names.slice(1).join(", ")}</p>}
      {api.length > 0 && (
        <details>
          <summary>Props und Typen</summary>
          <pre tabIndex={0}>{api.join("\n\n")}</pre>
        </details>
      )}
      {nativeApi.length > 0 && (
        <details>
          <summary>Props und Typen (React Native)</summary>
          <pre tabIndex={0}>{nativeApi.join("\n\n")}</pre>
        </details>
      )}
    </section>
  );
}

const PLATFORM_TEXT = { both: "React und React Native", web: "nur React", native: "nur React Native" } as const;

const matches = (card: Card, wanted: string): boolean =>
  `${card.title} ${card.note} ${card.names.join(" ")} ${PLATFORM_TEXT[platformsOf(card.names, card.module)]}`.toLowerCase().includes(wanted);

function App() {
  const dispatch = useGalleryDispatch();
  const { mode, palette } = useGallerySelector((state) => state.theme);
  lib.useThemePaint(palette, mode);
  useNativePalette();
  const [query, setQuery] = useState("");
  const active = useGallerySelector((state) => state[lib.REACT_LIB_STATE_KEY].tabs.active[NAV]) ?? "all";
  const wanted = query.trim().toLowerCase();
  // A search looks everywhere, whatever category is open.
  const shown = SECTIONS.filter((section) => wanted || active === "all" || section.title === active)
    .map((section) => ({ ...section, cards: section.cards.filter((card) => matches(card, wanted)) }))
    .filter((section) => section.cards.length);
  const count = shown.reduce((sum, section) => sum + section.cards.length, 0);
  const tabs = [
    { id: "all", label: "Alle" },
    ...SECTIONS.map((section) => ({ id: section.title, label: section.title, badge: section.cards.length })),
  ];
  const pick = (tab: string): void => {
    setQuery("");
    dispatch(lib.tabSelected({ group: NAV, tab }));
    window.scrollTo({ top: 0 });
  };
  return (
    <div className="gallery">
      <header className="top">
        <h1>react-lib</h1>
        <lib.SearchField id="find" className="find" label="Bausteine suchen" value={query} onChange={setQuery} />
        <span role="status">{count} Karten</span>
        <lib.ThemeToggle mode={mode} palette={palette} onChange={(next) => dispatch(modeSet(next))} />
      </header>
      <nav className="categories" aria-label="Kategorien">
        <lib.Tabs group={NAV} label="Kategorien" orientation="vertical" tabs={tabs} defaultTab="all" onTabChange={pick} activeTab={active} />
      </nav>
      <div role="main">
        <div className="pick">
          <lib.Select id="category" label="Kategorie" value={active} onChange={pick} options={tabs.map(({ id, label }) => [id, label] as const)} />
        </div>
        {shown.map((section) => (
          <div className="cards" key={section.title}>
            <h2>{section.title}</h2>
            {section.cards.map((card) => (
              <CardView key={card.id} card={card} />
            ))}
          </div>
        ))}
        {!shown.length && (
          <div className="empty">
            <p>Nichts gefunden für „{query}“.</p>
            <lib.Button onClick={() => setQuery("")}>Suche leeren</lib.Button>
          </div>
        )}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
