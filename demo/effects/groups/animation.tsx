import * as fx from "../../../src/fx/index.js";
import type { Group } from "../block.js";

export const animation: Group = {
  title: "Animation",
  blocks: [
    {
      name: "Reveal",
      note: "Inhalte kommen beim Sichtbarwerden.",
      render: () => (
        <div className="row">
          {(["below", "left", "scale", "blur", "right"] as const).map((from, at) => (
            <fx.Reveal key={from} from={from} delay={at * 80}>
              <span className="chip">{from}</span>
            </fx.Reveal>
          ))}
        </div>
      ),
    },
    {
      name: "Marquee",
      note: "Endlos, hält bei Hover.",
      render: () => (
        <fx.Marquee duration={16}>
          {["Delphi", "React", "Python", "PHP", "Docker", "MariaDB"].map((entry) => (
            <span key={entry} className="chip">
              {entry}
            </span>
          ))}
        </fx.Marquee>
      ),
    },
    {
      name: "Magnet",
      note: "Zieht zur Maus.",
      render: () => (
        <fx.Magnet>
          <button type="button" className="big">
            Komm her
          </button>
        </fx.Magnet>
      ),
    },
    {
      name: "ClickSpark",
      note: "Funken beim Klick.",
      render: () => (
        <fx.ClickSpark count={10} reach={32}>
          <button type="button" className="big">
            Drück mich
          </button>
        </fx.ClickSpark>
      ),
    },
    {
      name: "BorderBeam",
      note: "Licht am Rand.",
      render: () => (
        <fx.BorderBeam>
          <div className="box">läuft rundherum</div>
        </fx.BorderBeam>
      ),
    },
  ],
};
