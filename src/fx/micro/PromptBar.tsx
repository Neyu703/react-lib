import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { classes } from "../motion.js";
import { Arrow } from "./icons.js";

export type Mention = { name: string; note?: string };

export type PromptBarProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  /** While true the send button stops instead. */
  busy?: boolean;
  onStop?: () => void;
  /** Returns the rest of the sentence; it shows greyed out and Tab takes it. */
  suggest?: (value: string) => string;
  /** Offered after an @. */
  mentions?: Mention[];
  placeholder?: string;
  /** Extra buttons left of the send button, e.g. attach. */
  children?: ReactNode;
  disabled?: boolean;
  className?: string;
};

/** The word after the last @ before the cursor, if it is being typed. */
const OPEN_MENTION = /(^|\s)@([\p{L}\p{N}_-]*)$/u;

/** The input line of an assistant: grows with the text, completes it and offers mentions as a deck of cards. */
export function PromptBar({
  label,
  value,
  onChange,
  onSubmit,
  busy,
  onStop,
  suggest,
  mentions = [],
  placeholder,
  children,
  disabled,
  className,
}: PromptBarProps) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const [cursor, setCursor] = useState(value.length);
  const [pick, setPick] = useState(0);
  const [closedAt, setClosedAt] = useState<number | null>(null);

  const before = value.slice(0, cursor);
  const typed = OPEN_MENTION.exec(before);
  const start = typed ? typed.index + typed[1]!.length : -1;
  const found = typed && start !== closedAt ? mentions.filter((entry) => entry.name.toLowerCase().startsWith(typed[2]!.toLowerCase())).slice(0, 5) : [];
  const chosen = Math.min(pick, found.length - 1);
  const ghost = suggest && value && cursor === value.length && !found.length && !busy ? suggest(value) : "";
  const ready = value.trim() !== "" && !disabled;

  useLayoutEffect(() => {
    const element = field.current!;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [value]);

  const insert = (mention: Mention): void => {
    const head = `${value.slice(0, start)}@${mention.name} `;
    onChange(head + value.slice(cursor));
    setCursor(head.length);
    setPick(0);
    const element = field.current!;
    element.focus();
    // after React has written the new value
    queueMicrotask(() => element.setSelectionRange(head.length, head.length));
  };
  const send = (): void => {
    if (ready && !busy) onSubmit(value.trim());
  };

  const key = (event: KeyboardEvent): void => {
    if (event.nativeEvent.isComposing) return;
    if (found.length) {
      const move = { ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (move) {
        event.preventDefault();
        setPick((chosen + move + found.length) % found.length);
      } else if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault();
        insert(found[chosen]!);
      } else if (event.key === "Escape") {
        event.preventDefault();
        setClosedAt(start);
      }
      return;
    }
    if (ghost && (event.key === "Tab" || event.key === "ArrowRight") && !event.shiftKey) {
      event.preventDefault();
      onChange(value + ghost);
      setCursor(value.length + ghost.length);
    } else if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  return (
    <div className={classes("fx-prompt", className)} data-busy={busy || undefined} data-disabled={disabled || undefined}>
      {found.length ? (
        <ul className="fx-prompt-deck" id={id} role="listbox" aria-label="Erwähnen">
          {found.map((mention, at) => (
            <li
              key={mention.name}
              id={`${id}-${at}`}
              role="option"
              aria-selected={at === chosen}
              onPointerDown={(event) => event.preventDefault()}
              onPointerEnter={() => setPick(at)}
              onClick={() => insert(mention)}
            >
              <b>@{mention.name}</b>
              {mention.note ? <small>{mention.note}</small> : null}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="fx-prompt-text">
        <div className="fx-prompt-ghost" aria-hidden="true">
          <span>{value}</span>
          {ghost ? <em>{ghost}</em> : null}
        </div>
        <textarea
          ref={field}
          rows={1}
          aria-label={label}
          aria-autocomplete="list"
          aria-controls={found.length ? id : undefined}
          aria-activedescendant={found.length ? `${id}-${chosen}` : undefined}
          aria-describedby={ghost ? `${id}-ghost` : undefined}
          placeholder={placeholder ?? label}
          value={value}
          disabled={disabled}
          onChange={(event) => {
            setCursor(event.target.selectionStart);
            setClosedAt(null);
            setPick(0);
            onChange(event.target.value);
          }}
          onSelect={(event) => setCursor(event.currentTarget.selectionStart)}
          onKeyDown={key}
        />
        {ghost ? (
          <span className="fx-sr" id={`${id}-ghost`}>
            Vorschlag: {ghost}. Tab übernimmt ihn.
          </span>
        ) : null}
      </div>
      <div className="fx-prompt-tools">
        <span>{children}</span>
        <button
          type="button"
          className="fx-prompt-send fx-plain"
          aria-label={busy ? "Anhalten" : "Senden"}
          title={busy ? "Anhalten" : "Senden"}
          disabled={busy ? !onStop : !ready}
          onClick={busy ? onStop : send}
        >
          {busy ? <i /> : <Arrow />}
        </button>
      </div>
    </div>
  );
}
