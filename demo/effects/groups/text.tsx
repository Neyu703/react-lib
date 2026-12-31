import { useState } from "react";

import * as fx from "../../../src/fx/index.js";
import type { Group } from "../block.js";

const sentence = "Jeder Effekt ist unser eigener Code";

function Counter() {
  const [total, setTotal] = useState(1284);
  const format = (n: number): string => Math.round(n).toLocaleString("de-DE");
  return (
    <div className="column">
      <strong className="huge">
        <fx.CountUp value={total} format={format} />
      </strong>
      <button type="button" onClick={() => setTotal(total + 487)}>
        + 487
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
      name: "ScrambleText",
      note: "Löst sich von links auf, bei Hover erneut.",
      render: () => (
        <strong className="mono">
          <fx.ScrambleText text="ZUGRIFF ERLAUBT" replayOnHover duration={1200} />
        </strong>
      ),
    },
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
  ],
};
