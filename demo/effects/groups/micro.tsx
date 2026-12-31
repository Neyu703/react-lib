import { useState } from "react";

import { FlipCard, SendButton, SlideConfirm, ToggleBurst, UndoButton } from "../../../src/fx/index.js";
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

export const micro: Group = {
  title: "Micro",
  blocks: [
    {
      name: "SlideConfirm",
      note: "Bis ans Ende ziehen. Pfeiltasten gehen auch.",
      render: () => (
        <div className="column" style={{ inlineSize: "100%" }}>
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
  ],
};
