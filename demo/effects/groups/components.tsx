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
    carousel("morph", "Das nächste Bild wächst durch."),
    carousel("accordion", "Alle nebeneinander, eins breit."),
    { name: "SphereGallery dome", note: "Ziehen und loslassen, dreht nach.", render: () => <fx.SphereGallery label="Kuppel" items={many} /> },
    {
      name: "SphereGallery spiral",
      note: "Eine Wendel.",
      render: () => <fx.SphereGallery label="Spirale" items={many} layout="spiral" speed={20} />,
    },
    { name: "DriftWall", note: "Spalten ziehen gegeneinander.", render: () => <fx.DriftWall label="Wand" items={many} /> },
    { name: "DriftWall tilted", note: "Gekippt wie fliegende Poster.", render: () => <fx.DriftWall label="Poster" items={many} tilted /> },
    { name: "Masonry", note: "Verschieden hohe Kacheln.", render: () => <fx.Masonry items={uneven} columnWidth={90} /> },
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
  ],
};
