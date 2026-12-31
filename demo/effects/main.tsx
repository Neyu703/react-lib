// Click-through page of the effects. Build: node demo/effects/build.mjs <out.html>
import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import type { Block } from "./block.js";
import { animation } from "./groups/animation.js";
import { backgrounds } from "./groups/backgrounds.js";
import { components } from "./groups/components.js";
import { micro } from "./groups/micro.js";
import { text } from "./groups/text.js";

const GROUPS = [text, animation, components, micro, backgrounds].filter((group) => group.blocks.length);

/** Mounts its effect only near the viewport, so off-screen ones cost nothing and play on arrival. */
function Card({ block }: { block: Block }) {
  const [run, setRun] = useState(0);
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => setNear(entries.some((entry) => entry.isIntersecting)), {
      rootMargin: "200px",
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <section ref={ref} id={block.name.replaceAll(" ", "-")} className={block.wide ? "wide" : undefined}>
      <header>
        <h3>{block.name}</h3>
        <button type="button" onClick={() => setRun(run + 1)}>
          Nochmal
        </button>
      </header>
      <p>{block.note}</p>
      <div className="stage" key={run}>
        {near && block.render()}
      </div>
    </section>
  );
}

function App() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("Alle");
  const wanted = query.trim().toLowerCase();
  const shown = GROUPS.filter((entry) => group === "Alle" || entry.title === group)
    .map((entry) => ({
      ...entry,
      blocks: entry.blocks.filter((block) => `${block.name} ${block.note}`.toLowerCase().includes(wanted)),
    }))
    .filter((entry) => entry.blocks.length);
  const total = GROUPS.reduce((sum, entry) => sum + entry.blocks.length, 0);
  return (
    <>
      <nav className="top" aria-label="Gruppen">
        <h1>Effekte</h1>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`${total} durchsuchen`} aria-label="Effekte durchsuchen" />
        {["Alle", ...GROUPS.map((entry) => entry.title)].map((title) => (
          <button key={title} type="button" aria-pressed={group === title} onClick={() => setGroup(title)}>
            {title}
          </button>
        ))}
      </nav>
      {shown.map((entry) => (
        <main key={entry.title}>
          <h2>{entry.title}</h2>
          {entry.blocks.map((block) => (
            <Card key={block.name} block={block} />
          ))}
        </main>
      ))}
      {!shown.length && <p className="empty">Nichts gefunden für „{query}“.</p>}
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
