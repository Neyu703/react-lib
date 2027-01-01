import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import {
  ACCEPTED_IMAGES,
  fetchImage,
  prepareMessage,
  readImage,
  type DraftMedia,
  type MessageContent,
} from "./draft.js";
import { GiphyAttribution, GiphyPicker, GiphySource } from "./GiphyPicker.js";
import { validGiphyKey } from "./giphy.js";
import { editorText } from "./text.js";

interface Props {
  busy: boolean;
  label: string;
  giphyKey?: string;
  locale?: "de" | "en";
  buttonClassName?: string;
  onSend: (message: MessageContent) => Promise<boolean>;
}

const icon = (paths: string[]) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {paths.map((path) => <path key={path} d={path} />)}
  </svg>
);

const icons = {
  bold: icon(["M7 5h6a3.5 3.5 0 0 1 0 7H7z", "M7 12h7a3.5 3.5 0 0 1 0 7H7z"]),
  italic: icon(["M19 4h-9", "M14 20H5", "M15 4 9 20"]),
  list: icon(["M9 6h11", "M9 12h11", "M9 18h11", "M4 6h.01", "M4 12h.01", "M4 18h.01"]),
  image: icon(["M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", "m21 15-5-5L5 21", "M8.5 7.5h.01"]),
  link: icon(["M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.7 1.7", "M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.7-1.7"]),
  send: icon(["M22 2 11 13", "M22 2l-7 20-4-9-9-4z"]),
};

interface ToolProps { label: string; icon: ReactNode; disabled: boolean; expanded?: boolean; pressed?: boolean; onClick: () => void }

/** Hält die Markierung im Editor, wenn ein Knopf mit der Maus gedrückt wird. */
const keepSelection = (event: MouseEvent) => event.preventDefault();

function ToolButton({ label, icon: glyph, disabled, expanded, pressed, onClick }: ToolProps) {
  return (
    <button className="message-composer__tool" type="button" aria-label={label} title={label} aria-expanded={expanded} aria-pressed={pressed} disabled={disabled} onMouseDown={keepSelection} onClick={onClick}>
      {glyph}
    </button>
  );
}

/** Ob der Editor-Befehl am Cursor gerade gilt; nicht jeder Host kennt die Befehls-API, dann gilt er als aus. */
function commandState(command: string): boolean {
  try {
    return document.queryCommandState(command);
  } catch {
    return false;
  }
}

export function MessageComposer({ busy, label, giphyKey, locale = "de", buttonClassName, onSend }: Props) {
  const [text, setText] = useState("");
  const [media, setMedia] = useState<DraftMedia>();
  const [reading, setReading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [imageError, setImageError] = useState("");
  const [sendError, setSendError] = useState("");
  const sending = useRef(false);
  const [address, setAddress] = useState("");
  const [linkOpen, setLinkOpen] = useState(false);
  const editor = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState({ bold: false, italic: false, list: false });
  const [unavailable, setUnavailable] = useState(false);
  const { message, error } = prepareMessage(text, media, locale);
  const labelFor = (german: string, english: string) => locale === "en" ? english : german;
  const sendable = Boolean(message) && !busy && !reading;
  const sendFailed = labelFor("Die Nachricht wurde nicht gesendet. Dein Entwurf bleibt erhalten, versuche es noch einmal.", "The message was not sent. Your draft is kept, please try again.");

  const refreshActive = () => {
    const anchor = document.getSelection()?.anchorNode;
    if (!anchor || !editor.current?.contains(anchor)) return;
    const next = { bold: commandState("bold"), italic: commandState("italic"), list: commandState("insertUnorderedList") };
    setActive((current) =>
      current.bold === next.bold && current.italic === next.italic && current.list === next.list ? current : next,
    );
  };

  useEffect(() => {
    document.addEventListener("selectionchange", refreshActive);
    return () => document.removeEventListener("selectionchange", refreshActive);
  }, []);

  /** Fett, Kursiv und Liste wirken wie bei WhatsApp auf die Markierung und schalten bei erneutem Klick wieder aus; Fett und Kursiv lassen sich kombinieren. */
  function toggle(kind: "bold" | "italic" | "list") {
    const input = editor.current;
    /* v8 ignore next -- @preserve: type guard, the editor is mounted whenever a format button is */
    if (!input) return;
    input.focus();
    document.execCommand(kind === "list" ? "insertUnorderedList" : kind);
    setText(editorText(input));
    refreshActive();
  }

  function attach(files: FileList | null) {
    if (busy || reading || !files?.length) return;
    if (files.length > 1) {
      setImageError(labelFor("Hänge jeweils ein Bild an.", "Choose one image."));
      return;
    }
    const file = files[0];
    if (!file) return;
    void loadImage(async () => file);
  }

  async function loadImage(loadFile: () => Promise<File>) {
    if (busy || reading) return;
    setReading(true);
    setImageError("");
    try {
      const file = await loadFile();
      setMedia({ kind: "image", attachment: await readImage(file, locale), name: file.name });
      setAddress("");
      setLinkOpen(false);
    } catch (reason) {
      setImageError(reason instanceof Error ? reason.message : labelFor("Die Bilddatei konnte nicht gelesen werden.", "The image could not be read."));
    } finally {
      setReading(false);
    }
  }

  function removeMedia() {
    setMedia(undefined);
    setImageError("");
    setUnavailable(false);
  }

  /** Leert den Entwurf nur nach Erfolg; bei `false` oder Ausnahme bleibt er mit Meldung stehen, und ein zweiter Klick vor der Antwort sendet nichts doppelt. */
  async function send() {
    if (!message || sending.current) return;
    sending.current = true;
    setSendError("");
    try {
      if (await onSend(message)) {
        /* v8 ignore next -- @preserve: type guard, the editor is mounted while a message is sent */
        if (editor.current) editor.current.innerHTML = "";
        setText("");
        setAddress("");
        setLinkOpen(false);
        removeMedia();
      } else {
        setSendError(sendFailed);
      }
    } catch {
      setSendError(sendFailed);
    } finally {
      sending.current = false;
    }
  }

  return (
    <div
      className="message-composer"
      data-dragging={dragging}
      onDragOver={(event) => {
        if (Array.from(event.dataTransfer.types).some((type) => type === "Files" || type === "text/uri-list")) {
          event.preventDefault();
          event.dataTransfer.dropEffect = busy || reading ? "none" : "copy";
          setDragging(!busy && !reading);
        }
      }}
      onDragLeave={(event) => {
        if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) {
          setDragging(false);
        }
      }}
      onDrop={(event) => {
        setDragging(false);
        if (event.dataTransfer.files.length > 0) {
          event.preventDefault();
          attach(event.dataTransfer.files);
          return;
        }
        const url = event.dataTransfer.getData("text/uri-list").split(/\r?\n/).find((line) => line && !line.startsWith("#"));
        if (url) {
          event.preventDefault();
          void loadImage(() => fetchImage(url, locale));
        }
      }}
    >
      <div className="message-composer__toolbar" role="toolbar" aria-label={labelFor("Textformatierung", "Message formatting")}>
        <ToolButton label={labelFor("Fett", "Bold")} icon={icons.bold} disabled={busy} pressed={active.bold} onClick={() => toggle("bold")} />
        <ToolButton label={labelFor("Kursiv", "Italic")} icon={icons.italic} disabled={busy} pressed={active.italic} onClick={() => toggle("italic")} />
        <ToolButton label={labelFor("Liste", "List")} icon={icons.list} disabled={busy} pressed={active.list} onClick={() => toggle("list")} />
        <span className="message-composer__divider" aria-hidden="true" />
        <input
          ref={picker}
          type="file"
          hidden
          aria-label={labelFor("Bilddatei", "Image file")}
          accept={ACCEPTED_IMAGES}
          disabled={busy || reading}
          onChange={(event) => {
            attach(event.currentTarget.files);
            event.currentTarget.value = "";
          }}
        />
        <ToolButton
          label={media ? labelFor("Bild ersetzen", "Replace image") : labelFor("Bild auswählen", "Add image")}
          icon={icons.image}
          disabled={busy || reading}
          onClick={() => picker.current?.click()}
        />
        <ToolButton
          label={labelFor("Bildlink einfügen", "Import image from URL")}
          icon={icons.link}
          expanded={linkOpen}
          disabled={busy || reading}
          onClick={() => setLinkOpen(!linkOpen)}
        />
        {validGiphyKey(giphyKey) && (
          <GiphyPicker
            apiKey={giphyKey}
            locale={locale}
            buttonClassName={buttonClassName}
            toggleClassName="message-composer__tool message-composer__tool--text"
            disabled={busy || reading}
            onSelect={(gif) => {
              setMedia({ kind: "giphy", gif });
              setImageError("");
              setUnavailable(false);
            }}
          />
        )}
      </div>
      {linkOpen && (
        <form
          className="message-composer__link"
          onSubmit={(event) => {
            event.preventDefault();
            void loadImage(() => fetchImage(address, locale));
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setLinkOpen(false);
          }}
        >
          <input
            aria-label={labelFor("HTTPS-Bildlink", "Image URL")}
            type="url"
            placeholder="https://…"
            value={address}
            disabled={busy || reading}
            onChange={(event) => setAddress(event.target.value)}
          />
          <button className={buttonClassName} type="submit" disabled={busy || reading || !address.trim()}>{labelFor("Bild laden", "Import image")}</button>
        </form>
      )}
      <div
        ref={editor}
        className="message-composer__editor"
        role="textbox"
        aria-multiline="true"
        aria-label={labelFor("Nachricht", "Message")}
        aria-disabled={busy}
        contentEditable={!busy}
        data-placeholder={labelFor(`Nachricht an ${label} (erscheint nach dem nächsten Ping)`, `Message to ${label} (appears after the next ping)`)}
        data-empty={text.trim() === ""}
        onInput={(event) => {
          setText(editorText(event.currentTarget));
          setSendError("");
        }}
        onKeyDown={(event) => {
          const modifier = event.ctrlKey || event.metaKey;
          if (modifier && event.key === "Enter" && sendable) {
            event.preventDefault();
            void send();
            return;
          }
          const kind = { b: "bold", i: "italic" }[event.key.toLowerCase()];
          if (!modifier || !kind) return;
          event.preventDefault();
          toggle(kind as "bold" | "italic");
        }}
        onPaste={(event) => {
          event.preventDefault();
          document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
        }}
      />
      {error && <p className="banner" role="alert">{error}</p>}
      {media?.kind === "image" && (
        <div className="message-composer__preview">
          <img
            alt={labelFor(`Vorschau von ${media.name}`, "Image preview")}
            src={`data:${media.attachment.mime};base64,${media.attachment.data}`}
            onError={() => {
              setMedia(undefined);
              setImageError(labelFor("Für diese Datei konnte keine Bildvorschau geladen werden.", "The chosen file could not be displayed as an image."));
            }}
          />
          <span>{media.name}</span>
          <button className={buttonClassName} type="button" disabled={busy || reading} onClick={removeMedia}>{labelFor("Bild entfernen", "Remove image")}</button>
        </div>
      )}
      {media?.kind === "giphy" && (
        <div className="message-composer__preview">
          {unavailable || !media.gif.previewUrl
            ? <span>{labelFor("Vorschau nicht verfügbar.", "Preview unavailable")}</span>
            : <img alt={labelFor(`Vorschau von ${media.gif.title}`, "Image preview")} src={media.gif.previewUrl} referrerPolicy="no-referrer" onError={() => setUnavailable(true)} />}
          <div>
            <span>{media.gif.title}</span>
            <GiphySource gif={media.gif} />
          </div>
          <GiphyAttribution />
          <button className={buttonClassName} type="button" disabled={busy || reading} onClick={removeMedia}>{labelFor("GIF entfernen", "Remove image")}</button>
        </div>
      )}
      {imageError && <p className="banner" role="alert">{imageError}</p>}
      {sendError && <p className="banner" role="alert">{sendError}</p>}
      <div className="message-composer__footer">
        {reading
          ? <span className="hint" role="status">{labelFor("Bild wird geladen …", "Loading image …")}</span>
          : <span className="hint">{labelFor("Bild hierher ziehen · PNG, JPEG, GIF, WebP · bis 2 MiB", "Drop an image or image link here · max. 2 MiB")}</span>}
        <button
          className={`${buttonClassName ?? ""} message-composer__send`.trim()}
          type="button"
          aria-busy={busy}
          title={labelFor("Strg+Enter", "Ctrl+Enter")}
          disabled={!sendable}
          onClick={() => void send()}
        >
          {icons.send}
          {labelFor("Nachricht senden", "Send message")}
        </button>
      </div>
    </div>
  );
}
