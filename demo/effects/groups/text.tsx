import { useState } from "react";

import * as fx from "../../../src/fx/index.js";
import type { Group } from "../block.js";

const sentence = "Jeder Effekt ist unser eigener Code";

function Counter({ rolling }: { rolling?: boolean }) {
  const [total, setTotal] = useState(1284);
  const format = (n: number): string => Math.round(n).toLocaleString("de-DE");
  const Number_ = rolling ? fx.RollingNumber : fx.CountUp;
  return (
    <div className="column">
      <strong className="huge">
        <Number_ value={total} format={format} />
      </strong>
      <button type="button" onClick={() => setTotal(total + 487)}>
        + 487
      </button>
    </div>
  );
}

function Board() {
  const [at, setAt] = useState(0);
  const places = ["BERLIN 14:05", "BREMEN 14:20", "KÖLN   15:00"];
  return (
    <div className="column">
      <fx.SplitFlap text={places[at]!} length={12} />
      <button type="button" onClick={() => setAt((at + 1) % places.length)}>
        Nächster Zug
      </button>
    </div>
  );
}

export const text: Group = {
  title: "Text",
  blocks: [
    {
      name: "TextReveal",
      note: "Wort- oder zeichenweise: rise, blur, flip.",
      render: () => (
        <div className="column">
          <fx.TextReveal text={sentence} />
          <fx.TextReveal text={sentence} by="char" variant="blur" stagger={20} />
          <fx.TextReveal text={sentence} variant="flip" stagger={90} />
        </div>
      ),
    },
    { name: "CountUp", note: "Zählt hoch und bei Änderungen weiter.", render: () => <Counter /> },
    { name: "RollingNumber", note: "Jede Ziffer rollt auf ihrer Walze.", render: () => <Counter rolling /> },
    {
      name: "TypeText",
      note: "Tippt, löscht, nächster Satz.",
      render: () => (
        <strong>
          <fx.TypeText phrases={["schnell gebaut", "eigener Code", "alles public"]} />
        </strong>
      ),
    },
    {
      name: "RotatingWords",
      note: "Ein Wort löst das andere ab, die Breite bleibt.",
      render: () => (
        <strong className="huge">
          Bau es <fx.RotatingWords className="accent" words={["schnell", "schön", "selbst", "sauber"]} />
        </strong>
      ),
    },
    {
      name: "ScrambleText",
      note: "Löst sich von links auf, bei Hover erneut.",
      render: () => (
        <strong className="mono">
          <fx.ScrambleText text="ZUGRIFF ERLAUBT" replayOnHover duration={1200} />
        </strong>
      ),
    },
    {
      name: "ShuffleText",
      note: "Buchstaben schieben sich einzeln ein, bei Hover erneut.",
      render: () => (
        <strong className="huge">
          <fx.ShuffleText text="NEU GEMISCHT" replayOnHover />
        </strong>
      ),
    },
    { name: "SplitFlap", note: "Klapptafel.", render: () => <Board /> },
    {
      name: "ShimmerText",
      note: "shine, gradient, glow.",
      render: () => (
        <strong className="column huge">
          <fx.ShimmerText>Glanz läuft drüber</fx.ShimmerText>
          <fx.ShimmerText variant="gradient">Verlauf wandert</fx.ShimmerText>
          <fx.ShimmerText variant="glow">Neonröhre</fx.ShimmerText>
        </strong>
      ),
    },
    {
      name: "GlitchText",
      note: "Dauernd oder nur bei Hover.",
      render: () => (
        <div className="column huge">
          <strong>
            <fx.GlitchText>SIGNAL VERLOREN</fx.GlitchText>
          </strong>
          <strong>
            <fx.GlitchText when="hover">zeig auf mich</fx.GlitchText>
          </strong>
        </div>
      ),
    },
    { name: "WarpText", note: "Welle im Wind.", render: () => <fx.WarpText text="WELLENGANG" /> },
    { name: "WarpText fuzz", note: "Schlechter Empfang, stärker unter dem Zeiger.", render: () => <fx.WarpText text="RAUSCHEN" variant="fuzz" /> },
    { name: "ParticleText", note: "Punkte fliegen ein und weichen dem Zeiger aus.", render: () => <fx.ParticleText text="PARTIKEL" /> },
    { name: "AsciiText", note: "Zeichenfeld, das unter dem Zeiger wuselt.", render: () => <fx.AsciiText text="ASCII" /> },
    {
      name: "ProximityText",
      note: "Buchstaben schwellen zum Zeiger hin an.",
      render: () => (
        <span className="huge">
          <fx.ProximityText text="Komm näher ran" />
        </span>
      ),
    },
    {
      name: "FocusWords",
      note: "Der Rahmen gleitet von Wort zu Wort.",
      render: () => (
        <strong className="huge">
          <fx.FocusWords text="Fokus auf das Wesentliche" />
        </strong>
      ),
    },
    {
      name: "TextTrail",
      note: "Der Zeiger hinterlässt das Wort.",
      render: () => (
        <fx.TextTrail text="hallo">
          <span>Maus hier bewegen</span>
        </fx.TextTrail>
      ),
    },
    {
      name: "CircleText",
      note: "Dreht sich, hält bei Hover.",
      render: () => <fx.CircleText text="eigene effekte • react-lib • " />,
    },
    { name: "CurvedText", note: "Endlos auf dem Bogen, lässt sich anschubsen.", wide: true, render: () => <fx.CurvedText text="zieh mich und wirf mich" /> },
    { name: "VelocityRows", note: "Wird mit dem Scrollen schneller und neigt sich.", wide: true, render: () => <fx.VelocityRows rows={["react-lib", "eigene effekte"]} /> },
    {
      name: "ScrollWords",
      note: "Deckt sich beim Scrollen Wort für Wort auf.",
      wide: true,
      render: () => (
        <div className="huge">
          <fx.ScrollWords variant="float" text="Scroll weiter und jedes Wort kommt an seinen Platz, rückwärts verschwindet es wieder." />
        </div>
      ),
    },
    {
      name: "MaskedText",
      note: "Buchstaben als Fenster auf bewegte Farbe.",
      render: () => (
        <span className="giant">
          <fx.MaskedText>FARBE</fx.MaskedText>
        </span>
      ),
    },
    {
      name: "DepthText",
      note: "Tiefe, die dem Zeiger folgt.",
      render: () => (
        <div className="column giant">
          <fx.DepthText text="BLOCK" />
          <fx.DepthText text="ECHO" variant="echo" layers={5} />
        </div>
      ),
    },
    { name: "StrokeText", note: "Zeichnet die Kontur, dann fließt Farbe ein.", render: () => <fx.StrokeText text="Handschrift" /> },
    { name: "FallingText", note: "Klick lässt die Wörter fallen. Danach anschubsen.", render: () => <fx.FallingText text="alle diese wörter fallen gleich nach unten" /> },
    {
      name: "TechText",
      note: "Eckklammern und Maßlinie.",
      render: () => (
        <span className="huge">
          <fx.TechText text="Sektor 7" note="status: bereit" />
        </span>
      ),
    },
  ],
};
