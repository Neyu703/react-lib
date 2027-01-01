import { useCallback, useState, type CSSProperties } from "react";
import { Button } from "../../web/buttons/Button.js";
import { InfoTip } from "../../web/overlays/InfoTip.js";
import { Switch } from "../../web/inputs/Switch.js";
import { DialogFrame, Modal } from "../dialogs/index.js";
import { reactLibHandlers } from "../../core/host.js";
import type { ChangelogData, ChangelogEntry } from "./types.js";

/** `{tab|Label}` in an entry text. */
export const TAB_LINK = /\{(\w+)\|([^}]+)\}/g;

/** Entry text: {tab|Label} becomes a link that opens that tab. */
function ChangelogText({ text, onTab }: { text: string; onTab: (tab: string) => void }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TAB_LINK)) {
    parts.push(text.slice(last, match.index));
    const tab = match[1] as string;
    parts.push(
      <a
        key={match.index}
        href="#"
        className="tab-link"
        data-tab={tab}
        onClick={(event) => {
          event.preventDefault();
          onTab(tab);
        }}
      >
        {match[2]}
      </a>,
    );
    last = match.index + match[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}

/** Stable hue (0-359) per area name, so the same area always gets the same chip colour. */
export function areaHue(name: string): number {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return hash;
}

/** Entry body: lines starting with "- " become a bullet list, other lines stay paragraphs. */
function ChangelogBody({ text, onTab }: { text: string; onTab: (tab: string) => void }) {
  const blocks: { bullets: boolean; lines: string[] }[] = [];
  text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line) => {
      const bullets = line.startsWith("- ");
      const last = blocks[blocks.length - 1];
      const content = bullets ? line.slice(2) : line;
      if (last && last.bullets && bullets) last.lines.push(content);
      else blocks.push({ bullets, lines: [content] });
    });
  return (
    <>
      {blocks.map((block, index) =>
        block.bullets ? (
          <ul key={index}>
            {block.lines.map((line, at) => (
              <li key={at}>
                <ChangelogText
                  text={line}
                  onTab={onTab}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p key={index}>
            <ChangelogText
              text={block.lines[0] as string}
              onTab={onTab}
            />
          </p>
        ),
      )}
    </>
  );
}

function ChangelogCard({ entry, onTab }: { entry: ChangelogEntry; onTab: (tab: string) => void }) {
  return (
    <article className="changelog-card">
      <header>
        <span
          className="changelog-area"
          style={{ "--area-hue": areaHue(entry.group) } as CSSProperties}
        >
          {entry.group}
        </span>
        {entry.title ? <h3>{entry.title}</h3> : null}
      </header>
      <ChangelogBody
        text={entry.text}
        onTab={onTab}
      />
    </article>
  );
}

export function ChangelogDialog({
  data,
  onClose,
}: {
  data: ChangelogData;
  onClose: (hidden: boolean) => void;
}) {
  const [hidden, setHidden] = useState(data.hidden);
  const days: { date: string; entries: ChangelogEntry[] }[] = [];
  data.entries.forEach((entry) => {
    const last = days[days.length - 1];
    if (last && last.date === entry.date) last.entries.push(entry);
    else days.push({ date: entry.date, entries: [entry] });
  });
  // a real attribute, set before the dialog opens, so that the InfoTip in the title does not get the first focus
  const initialFocus = useCallback((button: HTMLButtonElement | null) => button?.setAttribute("autofocus", ""), []);
  const openTab = (tab: string) => {
    onClose(hidden);
    reactLibHandlers().openTab(tab);
  };
  return (
    <Modal
      id="changelog-dialog"
      windowTitle="Neuigkeiten"
      open
      labelledBy="changelog-title"
      onClose={() => onClose(hidden)}
    >
      <DialogFrame
        id="changelog-form"
        titleId="changelog-title"
        title={
          <>
            Feature-Log{" "}
            <InfoTip>
              Alle Funktionen des Planners, neueste zuerst. Du findest sie jederzeit über
              „Feature-Log“ oben rechts.
            </InfoTip>
          </>
        }
        onSubmit={(event) => {
          event.preventDefault();
          onClose(hidden);
        }}
        actionsClassName="changelog-actions"
        actions={
          <>
            <Switch
              id="changelog-hide"
              checked={hidden}
              onChange={setHidden}
            >
              Nicht nochmal anzeigen
            </Switch>
            <Button
              ref={initialFocus}
              type="submit"
              variant="primary"
            >
              Schließen
            </Button>
          </>
        }
      >
        <div id="changelog-entries">
          {days.map((day, index) => (
            <details
              className="changelog-day"
              key={day.date + index}
              open={index === 0}
            >
              <summary>
                <span className="changelog-date">{day.date}</span>
                <span className="changelog-count">{day.entries.length}</span>
              </summary>
              {day.entries.map((entry, at) => (
                <ChangelogCard
                  key={at}
                  entry={entry}
                  onTab={openTab}
                />
              ))}
            </details>
          ))}
        </div>
      </DialogFrame>
    </Modal>
  );
}
