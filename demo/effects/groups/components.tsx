import { useState } from "react";

import * as fx from "../../../src/fx/index.js";
import type { Group } from "../block.js";

/** Placeholder picture, drawn here so the page needs no assets. */
export const picture = (hue: number): string =>
  `linear-gradient(150deg, hsl(${hue} 80% 62%), hsl(${hue + 60} 75% 38%) 60%, hsl(${hue + 110} 60% 18%))`;

const EFFECTS: fx.CardEffect[] = ["spotlight", "border", "holo", "glare", "pixel"];
const NAMES = ["Delphi", "React", "Python", "Docker", "PHP"];

export const cards: fx.StackCard[] = NAMES.map((name, at) => ({
  id: name,
  label: name,
  content: (
    <div className="face" style={{ background: picture(at * 67 + 10) }}>
      {name}
    </div>
  ),
}));

const pictures: fx.Slide[] = [20, 80, 140, 200, 250, 310, 350, 50].map((hue, at) => ({
  id: `p${hue}`,
  label: `Bild ${at + 1}`,
  content: <div className="face" style={{ background: picture(hue) }}>{at + 1}</div>,
}));

const many: fx.Slide[] = Array.from({ length: 18 }, (_, at) => ({
  id: `m${at}`,
  label: `Kachel ${at + 1}`,
  content: <div className="face" style={{ background: picture(at * 41) }}>{at + 1}</div>,
}));

const uneven: fx.Slide[] = many.slice(0, 9).map((entry, at) => ({
  ...entry,
  content: (
    <div className="face" style={{ background: picture(at * 41), height: 70 + ((at * 47) % 90) }}>
      {at + 1}
    </div>
  ),
}));

const carousel = (variant: fx.CarouselVariant, note: string) => ({
  name: `Carousel ${variant}`,
  note,
  render: () => <fx.Carousel label={variant} slides={pictures} variant={variant} />,
});

function DockDemo() {
  const [tab, setTab] = useState("home");
  const items = [
    ["home", "Start", "⌂", "#5b8def"],
    ["search", "Suche", "⌕", "#e2559b"],
    ["star", "Favoriten", "★", "#f0a020"],
    ["gear", "Einstellungen", "⚙", "#2fb67c"],
  ].map(([id, label, icon, tone]) => ({ id: id!, label: label!, icon, tone, active: tab === id, onSelect: () => setTab(id!) }));
  return (
    <div className="column docks">
      <fx.Dock label="Demo" items={items} />
      <fx.Dock label="Demo Glas" items={items} variant="glass" />
    </div>
  );
}

const places: fx.NavEntry[] = ["Start", "Projekte", "Team", "Kontakt"].map((label) => ({ id: label, label }));
const entries: fx.MenuEntry[] = [
  ["Start", "Übersicht", "#3f6fe0"],
  ["Projekte", "Alle Repos", "#c23f86"],
  ["Team", "Wer macht was", "#b06d00"],
  ["Kontakt", "Schreib uns", "#1d8a5c"],
].map(([label, detail, tone]) => ({ id: label!, label: label!, detail, tone, onSelect: () => undefined }));

function NavDemo() {
  const [active, setActive] = useState("Start");
  return (
    <div className="column">
      {(["pill", "goo", "line"] as const).map((variant) => (
        <fx.GlidingNav key={variant} label={variant} variant={variant} entries={places} active={active} onSelect={setActive} />
      ))}
    </div>
  );
}

function ArcDemo() {
  const [value, setValue] = useState("React");
  return <fx.OptionArc label="Sprache" options={cards.map((card) => ({ id: card.id, label: card.label }))} value={value} onChange={setValue} />;
}

function SliderDemo() {
  const [value, setValue] = useState(40);
  return (
    <div className="column sliders">
      <fx.ElasticSlider label="Lautstärke" value={value} onChange={setValue} start="−" end="+" />
      <fx.ElasticSlider label="Flüssig" value={value} onChange={setValue} variant="liquid" />
      <fx.ArcSlider label="Temperatur" value={value} onChange={setValue} format={(n) => `${n}°`} />
    </div>
  );
}

function ListDemo() {
  const [selected, setSelected] = useState<string>();
  return (
    <fx.AnimatedList
      label="Einträge"
      entries={Array.from({ length: 14 }, (_, at) => ({ id: `e${at}`, content: `Eintrag ${at + 1}` }))}
      selected={selected}
      onSelect={setSelected}
    />
  );
}

// A cut gem: two pyramids on an octagon, so the page needs no model file
const gem: fx.Mesh = {
  points: [
    ...Array.from({ length: 8 }, (_, at): [number, number, number] => [Math.cos((at * Math.PI) / 4), 0.15, Math.sin((at * Math.PI) / 4)]),
    [0, 0.8, 0],
    [0, -1.1, 0],
  ],
  faces: Array.from({ length: 8 }, (_, at) => [
    [8, (at + 1) % 8, at],
    [9, at, (at + 1) % 8],
  ]).flat(),
};

/** A textured cube as GLB bytes, built here so the page needs no model file. */
function crate(): ArrayBuffer {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  for (let at = 0; at < 16; at++) {
    ctx.fillStyle = `hsl(${(at % 4) * 40 + Math.floor(at / 4) * 70} 70% 55%)`;
    ctx.fillRect((at % 4) * 16, Math.floor(at / 4) * 16, 16, 16);
  }
  // Per side: its normal and the two directions across it
  const sides = [
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
    [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
    [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
    [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 0, 0], [0, 0, -1]],
    [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
  ];
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const;
  const positions = sides.flatMap(([n, u, v]) => corners.flatMap(([a, b]) => [0, 1, 2].map((k) => n![k]! + a * u![k]! + b * v![k]!)));
  const uvs = sides.flatMap(() => corners.flatMap(([a, b]) => [(a + 1) / 2, (1 - b) / 2]));
  const indices = sides.flatMap((_, side) => [0, 1, 2, 0, 2, 3].map((corner) => side * 4 + corner));
  const binary = new Uint8Array(positions.length * 4 + uvs.length * 4 + indices.length * 2);
  binary.set(new Uint8Array(new Float32Array(positions).buffer), 0);
  binary.set(new Uint8Array(new Float32Array(uvs).buffer), positions.length * 4);
  binary.set(new Uint8Array(new Uint16Array(indices).buffer), (positions.length + uvs.length) * 4);
  const json = new TextEncoder().encode(
    JSON.stringify({
      scenes: [{ nodes: [0] }],
      nodes: [{ mesh: 0 }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0, TEXCOORD_0: 1 }, indices: 2, material: 0 }] }],
      materials: [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 } } }],
      textures: [{ source: 0 }],
      images: [{ uri: canvas.toDataURL() }],
      buffers: [{}],
      bufferViews: [{ buffer: 0 }, { buffer: 0, byteOffset: positions.length * 4 }, { buffer: 0, byteOffset: (positions.length + uvs.length) * 4 }],
      accessors: [
        { bufferView: 0, componentType: 5126, count: 24, type: "VEC3" },
        { bufferView: 1, componentType: 5126, count: 24, type: "VEC2" },
        { bufferView: 2, componentType: 5123, count: 36, type: "SCALAR" },
      ],
    }),
  );
  const pad = (4 - (json.length % 4)) % 4;
  const length = json.length + pad;
  const glb = new Uint8Array(28 + length + binary.length);
  const view = new DataView(glb.buffer);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, glb.length, true);
  view.setUint32(12, length, true);
  view.setUint32(16, 0x4e4f534a, true);
  glb.fill(32, 20, 20 + length);
  glb.set(json, 20);
  view.setUint32(20 + length, binary.length, true);
  view.setUint32(24 + length, 0x004e4942, true);
  glb.set(binary, 28 + length);
  return glb.buffer;
}

const tile = (hue: number, mark: string): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="hsl(${hue} 80% 62%)"/><stop offset="1" stop-color="hsl(${hue + 70} 70% 30%)"/></linearGradient></defs><rect width="400" height="400" fill="url(#g)"/><text x="200" y="260" font-family="sans-serif" font-size="170" font-weight="800" text-anchor="middle" fill="#fff">${mark}</text></svg>`,
  )}`;

export const components: Group = {
  title: "Komponenten",
  blocks: [
    {
      name: "SpotlightCard",
      note: "spotlight, border, holo, glare, pixel. Jede kann sich neigen.",
      render: () => (
        <div className="row">
          {EFFECTS.map((effect) => (
            <fx.SpotlightCard key={effect} effect={effect} tilt={12} className="box" tabIndex={0}>
              {effect}
            </fx.SpotlightCard>
          ))}
        </div>
      ),
    },
    {
      name: "Profilkarte",
      note: "SpotlightCard mit holo und Neigung, nur Inhalt dazu.",
      render: () => (
        <fx.SpotlightCard effect="holo" tilt={16} className="profile">
          <span className="avatar" style={{ background: picture(250) }} />
          <strong>Neyu</strong>
          <small>Fachinformatiker AE</small>
          <fx.SpecularButton>Folgen</fx.SpecularButton>
        </fx.SpotlightCard>
      ),
    },
    {
      name: "CardGrid",
      note: "Bento: ein Licht für alle Karten.",
      render: () => (
        <fx.CardGrid columnWidth={120} className="fill">
          {NAMES.map((name, at) => (
            <fx.SpotlightCard key={name} effect="border" className={at === 0 ? "fx-wide" : undefined}>
              {name}
            </fx.SpotlightCard>
          ))}
        </fx.CardGrid>
      ),
    },
    {
      name: "CardGrid monochrome",
      note: "Farbe nur dort, wo der Zeiger ist.",
      render: () => (
        <fx.CardGrid monochrome columnWidth={100} className="fill">
          {[0, 60, 130, 200, 260, 320].map((hue) => (
            <fx.SpotlightCard key={hue} className="photo" style={{ background: picture(hue) }} />
          ))}
        </fx.CardGrid>
      ),
    },
    {
      name: "DecayCard",
      note: "Schnell drüberfahren: zerreißt und heilt.",
      render: () => (
        <fx.DecayCard>
          <div className="poster" style={{ background: picture(20) }}>
            VIBE
          </div>
        </fx.DecayCard>
      ),
    },
    {
      name: "SpecularButton",
      note: "Der Rand fängt das Licht der Maus, egal wo sie ist.",
      render: () => (
        <div className="row">
          <fx.SpecularButton>Loslegen</fx.SpecularButton>
          <fx.SpecularButton disabled>Aus</fx.SpecularButton>
        </div>
      ),
    },
    { name: "Dock", note: "Wächst, schiebt Nachbarn weg, zeigt den Namen. Unten die Glas-Variante.", render: () => <DockDemo /> },
    { name: "CardStack pile", note: "Oberste Karte wegwerfen, tippen oder Pfeiltasten.", render: () => <fx.CardStack label="Stapel" cards={cards} /> },
    {
      name: "CardStack swap",
      note: "Versetztes Deck, läuft von selbst.",
      render: () => <fx.CardStack label="Deck" cards={cards} variant="swap" autoPlay={2200} />,
    },
    { name: "CardFan", note: "Fächer, die aktive Karte steht auf.", render: () => <fx.CardFan label="Hand" cards={cards} /> },
    { name: "Folder", note: "Öffnet sich, die Blätter fächern aus.", render: () => <fx.Folder label="Projekte" papers={cards} /> },
    carousel("slide", "Ziehen, Pfeile, Punkte."),
    carousel("depth", "Nachbarn stehen schräg dahinter."),
    carousel("ring", "Dreht sich als 3D-Karussell."),
    carousel("arc", "Auf einem Kreisbogen."),
    carousel("morph", "Die Pixel schmelzen ins nächste Bild."),
    carousel("accordion", "Alle nebeneinander, eins breit."),
    { name: "SphereGallery dome", note: "Ziehen und loslassen, dreht nach.", render: () => <fx.SphereGallery label="Kuppel" items={many} /> },
    {
      name: "SphereGallery spiral",
      note: "Eine endlose Wendel.",
      render: () => <fx.SphereGallery label="Spirale" items={many} layout="spiral" speed={20} />,
    },
    { name: "DriftWall", note: "Spalten ziehen gegeneinander.", render: () => <fx.DriftWall label="Wand" items={many} /> },
    { name: "DriftWall tilted", note: "Gekippt wie fliegende Poster.", render: () => <fx.DriftWall label="Poster" items={many} tilted /> },
    { name: "Masonry", note: "Verschieden hohe Kacheln.", render: () => <fx.Masonry items={uneven} columnWidth={90} /> },
    { name: "GlidingNav", note: "pill, goo, line: der Marker wandert.", render: () => <NavDemo /> },
    ...(["stagger", "bubble", "cards"] as const).map((variant) => ({
      name: `RevealMenu ${variant}`,
      note: "Der Knopf öffnet und schließt, Escape und Außenklick auch.",
      render: () => (
        <div className="menu-room">
          <fx.RevealMenu label="Menü" entries={entries} variant={variant} />
        </div>
      ),
    })),
    { name: "FlowingMenu", note: "Band kommt von der Seite, von der du kommst.", render: () => <fx.FlowingMenu label="Seiten" entries={entries} /> },
    { name: "OptionArc", note: "Ziehen, Mausrad, Pfeiltasten.", render: () => <ArcDemo /> },
    { name: "Regler", note: "Elastisch, flüssig, gebogen.", render: () => <SliderDemo /> },
    { name: "AnimatedList", note: "Zeilen wachsen beim Scrollen herein.", render: () => <ListDemo /> },
    { name: "ModelViewer", note: "OBJ-Modell drehen, ohne 3D-Bibliothek.", render: () => <fx.ModelViewer label="Edelstein" model={gem} /> },
    {
      name: "ModelViewer glTF",
      note: "GLB-Würfel mit Textur.",
      render: () => <fx.ModelViewer label="Würfel" model={crate()} />,
    },
    { name: "FlyingPosters", note: "Scrollen: die Blätter biegen sich im Fahrtwind.", render: () => <fx.FlyingPosters label="Poster" items={pictures} /> },
    {
      name: "Lanyard",
      note: "Schwingen lassen, antippen dreht die Karte um.",
      render: () => (
        <fx.Lanyard
          label="Ausweis"
          back={
            <>
              <strong>KTE</strong>
              <small>Fachinformatiker AE</small>
            </>
          }
        >
          <span className="avatar" style={{ background: picture(200) }} />
          <strong>Neyu</strong>
        </fx.Lanyard>
      ),
    },
    {
      name: "GlassLens",
      note: "Ein Glastropfen folgt dem Zeiger.",
      render: () => (
        <fx.GlassLens className="fill">
          <div className="poster wide-poster" style={{ background: picture(280) }}>
            DURCHSICHT
          </div>
        </fx.GlassLens>
      ),
    },
    {
      name: "ScrollStack",
      note: "Beim Scrollen stapeln sie sich.",
      render: () => (
        <div className="scroller" tabIndex={0}>
          <fx.ScrollStack top={8}>
            {cards.map((card) => (
              <div key={card.id} className="slab">
                {card.content}
              </div>
            ))}
          </fx.ScrollStack>
          <div className="spacer" />
        </div>
      ),
    },
    {
      name: "GooeyMelt",
      note: "Kacheln zusammenziehen oder antippen, Escape trennt.",
      render: () => <fx.GooeyMelt first={{ src: tile(200, "A"), alt: "Bild A" }} second={{ src: tile(340, "B"), alt: "Bild B" }} />,
    },
  ],
};
