import { useState } from "react";

import { Checkbox, CodeInput, FlipCard, GlideList, RadioGroup, Rating, ScrubField, SecretField, Slider, SendButton, SlideConfirm, ToggleBurst, UndoButton } from "../../../src/fx/index.js";
import { Segmented } from "../../../src/Segmented.js";
import { Switch } from "../../../src/Switch.js";
import type { Group } from "../block.js";

const later = (fail = false) => () =>
  new Promise<void>((resolve, reject) => setTimeout(() => (fail ? reject(new Error("demo")) : resolve()), 1600));

function Toggles() {
  const [on, setOn] = useState<Record<string, boolean>>({});
  return (
    <div className="row">
      {(["heart", "bell", "star"] as const).map((kind) => (
        <ToggleBurst
          key={kind}
          kind={kind}
          label={kind}
          pressed={on[kind] === true}
          onChange={(next) => setOn({ ...on, [kind]: next })}
          {...(kind === "heart" ? { count: on[kind] ? 42 : 41 } : {})}
        />
      ))}
    </div>
  );
}

function Undo() {
  const [done, setDone] = useState(0);
  return (
    <div className="column">
      <UndoButton onCommit={() => setDone(done + 1)}>Alle archivieren</UndoButton>
      <small>{done}× archiviert</small>
    </div>
  );
}

function Switches() {
  const [on, setOn] = useState(true);
  const [tab, setTab] = useState("day");
  const [done, setDone] = useState(false);
  const [plan, setPlan] = useState("free");
  return (
    <div className="column">
      <Switch variant="squish" checked={on} onChange={setOn}>
        Benachrichtigungen
      </Switch>
      <Segmented id="demo-rubber" variant="rubber" label="Zeitraum" value={tab} onPick={setTab} options={[["day", "Tag"], ["week", "Woche"], ["month", "Monat"]]} />
      <Checkbox strike checked={done} onChange={setDone}>
        Einkaufen gehen
      </Checkbox>
      <RadioGroup label="Tarif" value={plan} onChange={setPlan} options={[["free", "Kostenlos"], ["pro", "Pro"]]} />
    </div>
  );
}

function Choices() {
  const [city, setCity] = useState("b");
  const [stars, setStars] = useState(3);
  return (
    <div className="column" style={{ inlineSize: "100%", gridTemplateColumns: "minmax(0, 1fr)" }}>
      <GlideList label="Stadt" value={city} onChange={setCity} options={[["a", "Aachen", "52062"], ["b", "Bonn", "53111"], ["c", "Chemnitz", "09111"]]} />
      <Rating label="Wie war es?" value={stars} onChange={setStars} />
    </div>
  );
}

function Numbers() {
  const [one, setOne] = useState<number | [number, number]>(40);
  const [range, setRange] = useState<number | [number, number]>([20, 70]);
  const [width, setWidth] = useState(240);
  return (
    <div className="column" style={{ inlineSize: "100%", gridTemplateColumns: "minmax(0, 1fr)" }}>
      <Slider label="Lautstärke" value={one} onChange={setOne} format={(n) => `${n} %`} />
      <Slider label="Preis" value={range} onChange={setRange} format={(n) => `${n} €`} />
      <ScrubField label="Breite" value={width} onChange={setWidth} min={0} max={999} unit="px" />
    </div>
  );
}

function Fields() {
  const [code, setCode] = useState("");
  const [secret, setSecret] = useState("sk-demo-4f9a2c71e8");
  return (
    <div className="column" style={{ inlineSize: "100%", gridTemplateColumns: "minmax(0, 1fr)" }}>
      <CodeInput label="Bestätigungscode" value={code} onChange={setCode} invalid={code.length === 6 && code !== "123456"} />
      <SecretField label="API-Schlüssel" value={secret} onChange={setSecret} copyable />
    </div>
  );
}

export const micro: Group = {
  title: "Micro",
  blocks: [
    {
      name: "SlideConfirm",
      note: "Bis ans Ende ziehen. Pfeiltasten gehen auch.",
      render: () => (
        <div className="column" style={{ inlineSize: "100%", gridTemplateColumns: "minmax(0, 1fr)" }}>
          <SlideConfirm label="Schieben zum Senden" onConfirm={later()} />
          <SlideConfirm label="Schieben zum Löschen" tone="danger" onConfirm={later(true)} />
        </div>
      ),
    },
    { name: "UndoButton", note: "Lunte brennt, zweiter Klick nimmt zurück.", render: () => <Undo /> },
    {
      name: "SendButton",
      note: "plane, fold, sling (ziehen und loslassen).",
      render: () => (
        <div className="column">
          <SendButton onSend={later()} />
          <SendButton variant="fold" onSend={later()} />
          <SendButton variant="sling" label="Zieh mich" onSend={later(true)} />
        </div>
      ),
    },
    { name: "ToggleBurst", note: "heart, bell, star.", render: () => <Toggles /> },
    {
      name: "FlipCard",
      note: "Antippen oder den Knopf in der Ecke.",
      render: () => <FlipCard front={<strong>Vorderseite</strong>} back={<span>Und hier steht das Kleingedruckte.</span>} />,
    },
    { name: "Schalter", note: "Switch squish, Segmented rubber, Checkbox, RadioGroup.", render: () => <Switches /> },
    { name: "Auswahl", note: "GlideList und Rating: erst sehen, dann wählen.", render: () => <Choices /> },
    { name: "Regler", note: "Slider mit einem oder zwei Griffen, ScrubField zum Ziehen.", render: () => <Numbers /> },
    { name: "Eingaben", note: "CodeInput (richtig ist 123456) und SecretField.", render: () => <Fields /> },
  ],
};
