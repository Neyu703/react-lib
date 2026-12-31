import { useState } from "react";

import { SCENES, ShaderBackground, type Scene, type SceneColors } from "../../../src/backgrounds/index.js";
import { BallPit, LiquidInk, TileWall } from "../../../src/fx/backgrounds/index.js";
import type { Group } from "../block.js";

/** The scene's accents on paper, to check that it also works on a light page. */
const onPaper = ([, accent, secondary]: SceneColors): SceneColors => ["#f6f4f1", accent, secondary];

const box = { position: "relative", width: "100%", height: 260, borderRadius: 16, overflow: "hidden" } as const;

/** A drawn landscape, so the demo needs no picture file. */
const PICTURE = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#2b1b4d"/><stop offset="1" stop-color="#ff8a5c"/></linearGradient></defs><rect width="800" height="450" fill="url(#s)"/><circle cx="560" cy="240" r="90" fill="#ffd166"/><path d="M0 330 180 200 330 320 480 230 800 380V450H0Z" fill="#3b2a63"/><path d="M0 400 260 300 520 410 800 330V450H0Z" fill="#171029"/></svg>`,
)}`;

const CARDS = ["Peaksort", "2048", "react-lib", "Singularity", "Bounty", "Ignition", "MapMate", "Sudoku", "Override"];

const extra = [
  {
    name: "Raster mit Bild",
    note: `scene="grid" variant="lens" image={…}: Zeiger verbiegt das eigene Bild.`,
    render: () => (
      <div style={box}>
        <ShaderBackground scene="grid" variant="lens" image={PICTURE} />
      </div>
    ),
  },
  {
    name: "TileWall",
    note: "Eigene Karten als schräge, ziehende Wand.",
    render: () => (
      <div style={box}>
        <TileWall items={CARDS.map((name) => <strong key={name}>{name}</strong>)} />
      </div>
    ),
  },
  {
    name: "BallPit",
    note: "Bälle stoßen voneinander ab, Zeiger schiebt, Klick sprengt.",
    render: () => (
      <div style={box}>
        <BallPit />
      </div>
    ),
  },
  {
    name: "LiquidInk",
    note: "Simulierte Strömung: mit Maus oder Finger rühren.",
    render: () => (
      <div style={box}>
        <LiquidInk />
      </div>
    ),
  },
];

function Stage({ scene }: { scene: Scene }) {
  const [variant, setVariant] = useState(scene.variants?.[0]);
  const [light, setLight] = useState(false);
  return (
    <div className="column" style={{ width: "100%" }}>
      <div style={{ position: "relative", width: "100%", height: 260, borderRadius: 16, overflow: "hidden" }}>
        <ShaderBackground scene={scene.id} variant={variant} colors={light ? onPaper(scene.colors) : undefined} />
        <strong
          className="huge"
          style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: light ? "#17151c" : "#fff" }}
        >
          Lesbarer Text
        </strong>
      </div>
      <div className="row">
        {(scene.variants ?? []).map((name) => (
          <button key={name} type="button" aria-pressed={name === variant} onClick={() => setVariant(name)}>
            {name}
          </button>
        ))}
        <button type="button" aria-pressed={light} onClick={() => setLight(!light)}>
          Hell
        </button>
      </div>
    </div>
  );
}

export const backgrounds: Group = {
  title: "Hintergründe",
  blocks: [...extra, ...SCENES.map((scene) => ({
    name: scene.label,
    note: `scene="${scene.id}"${scene.variants ? `, variant: ${scene.variants.join(", ")}` : ""}`,
    render: () => <Stage scene={scene} />,
  }))],
};
