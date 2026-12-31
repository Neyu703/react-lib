// Click-through blocks of src/fx/micro.
import { useState, type ReactNode } from "react";

import { FlipCard, SendButton, SlideConfirm, ToggleBurst, UndoButton } from "../../src/fx/index.js";

const later = (fail = false) => () =>
  new Promise<void>((resolve, reject) => setTimeout(() => (fail ? reject(new Error("demo")) : resolve()), 1600));

function Block({ name, note, children }: { name: string; note: string; children: ReactNode }) {
  return (
    <section>
      <header>
        <h2>{name}</h2>
      </header>
      <p>{note}</p>
      <div className="stage">{children}</div>
    </section>
  );
}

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

export function MicroBlocks() {
  const [deleted, setDeleted] = useState(0);
  return (
    <>
      <Block name="SlideConfirm" note="Bis ans Ende ziehen. Pfeiltasten gehen auch.">
        <div className="column wide">
          <SlideConfirm label="Schieben zum Senden" onConfirm={later()} />
          <SlideConfirm label="Schieben zum Löschen" tone="danger" onConfirm={later(true)} />
        </div>
      </Block>
      <Block name="UndoButton" note="Lunte brennt, zweiter Klick nimmt zurück.">
        <div className="column">
          <UndoButton onCommit={() => setDeleted(deleted + 1)}>Alle archivieren</UndoButton>
          <small>{deleted}× archiviert</small>
        </div>
      </Block>
      <Block name="SendButton" note="plane, fold, sling (ziehen und loslassen).">
        <div className="column">
          <SendButton onSend={later()} />
          <SendButton variant="fold" onSend={later()} />
          <SendButton variant="sling" label="Zieh mich" onSend={later(true)} />
        </div>
      </Block>
      <Block name="ToggleBurst" note="heart, bell, star.">
        <Toggles />
      </Block>
      <Block name="FlipCard" note="Antippen oder den Knopf in der Ecke.">
        <FlipCard front={<strong>Vorderseite</strong>} back={<span>Und hier steht das Kleingedruckte.</span>} />
      </Block>
    </>
  );
}
