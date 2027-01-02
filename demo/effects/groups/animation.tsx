import { useState } from "react";

import * as fx from "../../../src/fx/index.js";
import type { Group } from "../block.js";

const picture = (from: string, to: string): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="640" height="400" fill="url(#g)"/><g fill="none" stroke="#fff" stroke-width="6" opacity=".7"><circle cx="200" cy="200" r="110"/><circle cx="420" cy="160" r="70"/><path d="M0 320 160 230 300 330 470 220 640 310"/></g></svg>`,
  )}`;
const PICTURES = [picture("#0a6cff", "#19c3a6"), picture("#ff5f6d", "#ffc371"), picture("#7b2ff7", "#f107a3")];
const MARK = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><text x="320" y="270" font-family="system-ui,sans-serif" font-weight="900" font-size="220" text-anchor="middle">SLOP</text></svg>',
)}`;

function WaveDemo() {
  const [done, setDone] = useState(false);
  return (
    <fx.ConfirmWave
      done={done}
      className="fill"
      after={
        <div className="column" style={{ padding: 24, textAlign: "center" }}>
          <strong>Bestellt</strong>
          <span>3 Artikel sind unterwegs.</span>
          <button type="button" onClick={() => setDone(false)}>
            Zurück
          </button>
        </div>
      }
    >
      <div className="column" style={{ padding: 24, textAlign: "center" }}>
        <strong>Warenkorb</strong>
        <span>3 Artikel, 48,90 €</span>
        <button type="button" onClick={() => setDone(true)}>
          Kostenpflichtig bestellen
        </button>
      </div>
    </fx.ConfirmWave>
  );
}

export const animation: Group = {
  title: "Animation",
  blocks: [
    {
      name: "Reveal",
      note: "Inhalte kommen beim Sichtbarwerden.",
      render: () => (
        <div className="row">
          {(["below", "left", "scale", "blur", "halftone", "wipe", "right"] as const).map((from, at) => (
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
    {
      name: "CursorTrail blob",
      note: "Zeiger oder Finger bewegen, auch drücken.",
      render: () => (
        <fx.CursorTrail variant="blob" className="area" />
      ),
    },
    {
      name: "CursorTrail glow",
      note: "Zeiger oder Finger bewegen, auch drücken.",
      render: () => (
        <fx.CursorTrail variant="glow" className="area" />
      ),
    },
    {
      name: "CursorTrail ghost",
      note: "Zeiger oder Finger bewegen, auch drücken.",
      render: () => (
        <fx.CursorTrail variant="ghost" className="area" />
      ),
    },
    {
      name: "CursorTrail swarm",
      note: "Zeiger oder Finger bewegen, auch drücken.",
      render: () => (
        <fx.CursorTrail variant="swarm" className="area" />
      ),
    },
    {
      name: "CursorTrail splash",
      note: "Zeiger oder Finger bewegen, auch drücken.",
      render: () => (
        <fx.CursorTrail variant="splash" className="area" />
      ),
    },
    {
      name: "CursorTrail ribbons",
      note: "Zeiger oder Finger bewegen, auch drücken.",
      render: () => (
        <fx.CursorTrail variant="ribbons" className="area" />
      ),
    },
    {
      name: "CursorTrail pixels",
      note: "Zeiger oder Finger bewegen, auch drücken.",
      render: () => (
        <fx.CursorTrail variant="pixels" className="area" />
      ),
    },
    {
      name: "CursorTrail metaballs",
      note: "Zeiger oder Finger bewegen, auch drücken.",
      render: () => (
        <fx.CursorTrail variant="metaballs" className="area" />
      ),
    },
    {
      name: "CursorTrail grid",
      note: "Zeiger oder Finger bewegen, auch drücken.",
      render: () => (
        <fx.CursorTrail variant="grid" className="area" />
      ),
    },
    {
      name: "ImageTrail",
      note: "Bilder fallen entlang des Zeigers.",
      render: () => (
        <fx.ImageTrail images={PICTURES} className="area" spacing={50} />
      ),
    },
    {
      name: "CursorReticle lock",
      note: "Ecken rasten um Ziele ein, auch per Tastatur.",
      render: () => (
        <fx.CursorReticle className="area row">
          <button type="button">Ziel A</button>
          <button type="button">Ein breiteres Ziel</button>
        </fx.CursorReticle>
      ),
    },
    {
      name: "CursorReticle crosshair",
      note: "Fadenkreuz.",
      render: () => (
        <fx.CursorReticle variant="crosshair" className="area" >
          <div className="area" />
        </fx.CursorReticle>
      ),
    },
    {
      name: "PixelSwap",
      note: "Hover oder Fokus tauscht den Inhalt.",
      render: () => (
        <fx.PixelSwap first={<div className="box">Vorne</div>} second={<div className="box">Hinten</div>} />
      ),
    },
    {
      name: "ScrollExpand",
      note: "Geht beim Reinscrollen auf.",
      render: () => (
        <fx.ScrollExpand className="stretch">
          <img className="photo" src={PICTURES[0]} alt="" />
        </fx.ScrollExpand>
      ),
    },
    {
      name: "BorderBeam electric",
      note: "Rand mit Strom oder Neon.",
      render: () => (
        <fx.BorderBeam variant="electric">
          <div className="box">electric</div>
        </fx.BorderBeam>
      ),
    },
    {
      name: "BorderBeam neon",
      note: "Rand mit Strom oder Neon.",
      render: () => (
        <fx.BorderBeam variant="neon">
          <div className="box">neon</div>
        </fx.BorderBeam>
      ),
    },
    {
      name: "NeonMark neon",
      note: "Logo oder Wort leuchtet.",
      render: () => (
        <fx.NeonMark variant="neon">
          <strong className="logo">SLOP</strong>
        </fx.NeonMark>
      ),
    },
    {
      name: "NeonMark electric",
      note: "Logo oder Wort leuchtet.",
      render: () => (
        <fx.NeonMark variant="electric">
          <strong className="logo">SLOP</strong>
        </fx.NeonMark>
      ),
    },
    {
      name: "Glare",
      note: "Glanz bei Hover, Fokus, Tippen.",
      render: () => (
        <fx.Glare tabIndex={0}>
          <div className="box">drüberfahren</div>
        </fx.Glare>
      ),
    },
    {
      name: "EdgeBlur",
      note: "Unschärfe wächst zum Rand.",
      render: () => (
        <div className="framed">
          <div className="scroller">{"Text scrollt unter der Unschärfe durch. ".repeat(20)}</div>
          <fx.EdgeBlur size="45%" />
        </div>
      ),
    },
    {
      name: "Grain",
      note: "Filmkorn.",
      render: () => (
        <div className="framed">
          <img className="photo" src={PICTURES[1]} alt="" />
          <fx.Grain opacity={0.35} />
        </div>
      ),
    },
    {
      name: "DitherVeil",
      note: "Pixelschleier löst sich bei Hover, Fokus, Tippen.",
      render: () => (
        <fx.DitherVeil>
          <img className="photo" src={PICTURES[2]} alt="Verlauf" />
        </fx.DitherVeil>
      ),
    },
    {
      name: "BlurShape circle",
      note: "Scharf nur unter dem Zeiger.",
      render: () => (
        <fx.BlurShape shape="circle">Form</fx.BlurShape>
      ),
    },
    {
      name: "BlurShape triangle",
      note: "Scharf nur unter dem Zeiger.",
      render: () => (
        <fx.BlurShape shape="triangle">Form</fx.BlurShape>
      ),
    },
    {
      name: "Distortion ripple",
      note: "Zeiger bewegen und drücken.",
      render: () => (
        <fx.Distortion variant="ripple" image={PICTURES[0]} className="area" />
      ),
    },
    {
      name: "Distortion mesh",
      note: "Zeiger bewegen und drücken.",
      render: () => (
        <fx.Distortion variant="mesh" image={PICTURES[0]} className="area" />
      ),
    },
    {
      name: "Distortion metal",
      note: "Zeiger bewegen und drücken.",
      render: () => (
        <fx.Distortion variant="metal" image={MARK} className="area" />
      ),
    },
    {
      name: "Distortion laser",
      note: "Zeiger bewegen und drücken.",
      render: () => (
        <fx.Distortion variant="laser" className="area" />
      ),
    },
    {
      name: "Distortion strands",
      note: "Zeiger bewegen und drücken.",
      render: () => (
        <fx.Distortion variant="strands" className="area" />
      ),
    },
    {
      name: "Distortion orb",
      note: "Zeiger bewegen und drücken.",
      render: () => (
        <fx.Distortion variant="orb" className="area" />
      ),
    },
    {
      name: "CubeField",
      note: "Würfel drehen sich zum Zeiger, Klick schickt eine Welle.",
      render: () => (
        <fx.CubeField className="stretch" />
      ),
    },
    {
      name: "Orbit",
      note: "Kreist, hält bei Hover.",
      render: () => (
        <fx.Orbit center={<strong>KTE</strong>} tip={55} radius={100}>
          {["TS", "Py", "PHP", "SQL", "🐳"].map((entry) => (
            <span key={entry} className="chip">
              {entry}
            </span>
          ))}
        </fx.Orbit>
      ),
    },
    {
      name: "StickerPeel",
      note: "Ecke rollt sich, ziehen oder Pfeiltasten, Pos1 setzt zurück.",
      render: () => (
        <fx.StickerPeel label="Sticker, verschiebbar">Klebt!</fx.StickerPeel>
      ),
    },
    {
      name: "Marquee senkrecht",
      note: "Läuft nach oben.",
      render: () => (
        <fx.Marquee vertical duration={10} className="tall">
          {["eins", "zwei", "drei", "vier"].map((entry) => (
            <span key={entry} className="chip">
              {entry}
            </span>
          ))}
        </fx.Marquee>
      ),
    },
    { name: "ConfirmWave", note: "Bestätigen schickt eine Welle vom Knopf aus.", render: () => <WaveDemo /> },
  ],
};
