// Click-through page of the effects. Build: node demo/effects/build.mjs <out.html>
import { StrictMode, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import {
  BorderBeam,
  ClickSpark,
  CountUp,
  Dock,
  Magnet,
  Marquee,
  Reveal,
  ScrambleText,
  ShimmerText,
  SpotlightCard,
  TextReveal,
  TypeText,
} from "../../src/fx/index.js";
import { MicroBlocks } from "./micro.js";

function Block({ name, note, children }: { name: string; note: string; children: (run: number) => ReactNode }) {
  const [run, setRun] = useState(0);
  return (
    <section>
      <header>
        <h2>{name}</h2>
        <button type="button" onClick={() => setRun(run + 1)}>
          Nochmal
        </button>
      </header>
      <p>{note}</p>
      <div className="stage" key={run}>
        {children(run)}
      </div>
    </section>
  );
}

const sentence = "Jeder Effekt ist unser eigener Code";

function App() {
  const [total, setTotal] = useState(1284);
  const [tab, setTab] = useState("home");
  return (
    <main>
      <h1>Effekte, Welle 1</h1>
      <Block name="TextReveal" note="Wortweise oder zeichenweise: rise, blur, flip.">
        {() => (
          <div className="column">
            <TextReveal text={sentence} />
            <TextReveal text={sentence} by="char" variant="blur" stagger={20} />
            <TextReveal text={sentence} variant="flip" stagger={90} />
          </div>
        )}
      </Block>
      <Block name="CountUp" note="Zählt hoch und bei Änderungen weiter.">
        {() => (
          <div className="column">
            <strong>
              <CountUp value={total} format={(n) => Math.round(n).toLocaleString("de-DE")} />
            </strong>
            <button type="button" onClick={() => setTotal(total + 487)}>
              + 487
            </button>
          </div>
        )}
      </Block>
      <Block name="TypeText" note="Tippt, löscht, nächstes Wort.">
        {() => (
          <strong>
            <TypeText phrases={["schnell gebaut", "eigener Code", "alles public"]} />
          </strong>
        )}
      </Block>
      <Block name="ScrambleText" note="Löst sich von links auf. Mit der Maus drüber startet es neu.">
        {() => (
          <strong className="mono">
            <ScrambleText text="ZUGRIFF ERLAUBT" replayOnHover duration={1200} />
          </strong>
        )}
      </Block>
      <Block name="ShimmerText" note="shine, gradient, glow.">
        {() => (
          <strong className="column">
            <ShimmerText>Glanz läuft drüber</ShimmerText>
            <ShimmerText variant="gradient">Verlauf wandert</ShimmerText>
            <ShimmerText variant="glow">Neonröhre</ShimmerText>
          </strong>
        )}
      </Block>
      <Block name="Reveal" note="Inhalte kommen beim Sichtbarwerden.">
        {() => (
          <div className="row">
            {(["below", "left", "scale", "blur", "right"] as const).map((from, at) => (
              <Reveal key={from} from={from} delay={at * 120}>
                <span className="chip">{from}</span>
              </Reveal>
            ))}
          </div>
        )}
      </Block>
      <Block name="Marquee" note="Endlos, hält beim Darüberfahren an.">
        {() => (
          <Marquee duration={16}>
            {["Delphi", "React", "Python", "PHP", "Docker", "MariaDB"].map((entry) => (
              <span key={entry} className="chip">
                {entry}
              </span>
            ))}
          </Marquee>
        )}
      </Block>
      <Block name="Magnet" note="Zieht zur Maus. Am Handy bleibt er stehen.">
        {() => (
          <Magnet>
            <button type="button" className="big">
              Komm her
            </button>
          </Magnet>
        )}
      </Block>
      <Block name="ClickSpark" note="Funken beim Klick oder Tippen.">
        {() => (
          <ClickSpark count={10} reach={32}>
            <button type="button" className="big">
              Drück mich
            </button>
          </ClickSpark>
        )}
      </Block>
      <Block name="BorderBeam" note="Licht am Rand.">
        {() => (
          <BorderBeam>
            <div className="box">läuft rundherum</div>
          </BorderBeam>
        )}
      </Block>
      <Block name="SpotlightCard" note="Licht unter dem Zeiger, rechts mit Neigung.">
        {() => (
          <div className="row">
            <SpotlightCard className="box">flach</SpotlightCard>
            <SpotlightCard className="box" tilt={14}>
              geneigt
            </SpotlightCard>
          </div>
        )}
      </Block>
      <Block name="Dock" note="Wächst unter der Maus, die Leiste bleibt ruhig.">
        {() => (
          <Dock
            label="Demo"
            items={[
              ["home", "Start", "⌂"],
              ["search", "Suche", "⌕"],
              ["star", "Favoriten", "★"],
              ["gear", "Einstellungen", "⚙"],
            ].map(([id, label, icon]) => ({
              id: id!,
              label: label!,
              icon,
              active: tab === id,
              onSelect: () => setTab(id!),
            }))}
          />
        )}
      </Block>
      <MicroBlocks />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
