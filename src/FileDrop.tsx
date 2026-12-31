import { useId, useState, type DragEvent, type ReactNode } from "react";

export type FileDropProps = {
  /** What to pick, e.g. "CSV wählen oder hierher ziehen". Also the accessible name. */
  label: ReactNode;
  /** Gets only files that fit `accept`; never called with an empty list. */
  onFiles: (files: File[]) => void;
  /** Like the attribute of a file input: ".csv,image/*". Dropped files are checked against it too. */
  accept?: string;
  multiple?: boolean;
  /** Small text below, e.g. allowed types and size. */
  hint?: ReactNode;
  /** Failure of the app (upload, reading); shown like the field's own messages. */
  error?: ReactNode;
  disabled?: boolean;
  /** The app is working on the files: no new ones, and screen readers hear that it is busy. */
  busy?: boolean;
  id?: string;
  className?: string;
  /** Shown when nothing dropped fits `accept`. */
  wrongTypeText?: string;
  /** Shown when several files are dropped but only one is allowed. */
  tooManyText?: string;
};

/** Whether a file fits an `accept` list. An empty list takes everything. */
export function acceptsFile(file: Pick<File, "name" | "type">, accept = ""): boolean {
  const rules = accept
    .toLowerCase()
    .split(",")
    .map((rule) => rule.trim())
    .filter(Boolean);
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return (
    rules.length === 0 ||
    rules.some((rule) =>
      rule.startsWith(".") ? name.endsWith(rule) : rule.endsWith("/*") ? type.startsWith(rule.slice(0, -1)) : type === rule,
    )
  );
}

/** A surface to pick files by click or keyboard, or to drop them on. The file input inside does the native part. */
export function FileDrop({
  label,
  onFiles,
  accept,
  multiple = false,
  hint,
  error,
  disabled = false,
  busy = false,
  id,
  className,
  wrongTypeText = "Dieser Dateityp passt hier nicht.",
  tooManyText = "Bitte nur eine Datei.",
}: FileDropProps) {
  const own = useId();
  const [over, setOver] = useState(false);
  const [refused, setRefused] = useState("");
  const locked = disabled || busy;
  const message = refused || error;

  const take = (list: FileList | null): void => {
    const files = Array.from(list ?? []);
    if (locked || files.length === 0) return;
    const fitting = files.filter((file) => acceptsFile(file, accept));
    const problem = fitting.length === 0 ? wrongTypeText : !multiple && files.length > 1 ? tooManyText : "";
    setRefused(problem);
    if (!problem) onFiles(fitting);
  };

  const onDragOver = (event: DragEvent): void => {
    // Without this the browser would open the file, also on a locked field
    event.preventDefault();
    event.dataTransfer.dropEffect = locked ? "none" : "copy";
    setOver(!locked);
  };

  return (
    <div className={["file-drop", className ?? ""].filter(Boolean).join(" ")}>
      <label
        className="file-drop-area"
        data-over={over || undefined}
        data-locked={locked || undefined}
        aria-busy={busy || undefined}
        onDragOver={onDragOver}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          take(event.dataTransfer.files);
        }}
      >
        <input
          id={id}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={locked}
          aria-invalid={message ? true : undefined}
          aria-describedby={`${own}-hint ${own}-error`}
          onChange={(event) => {
            take(event.target.files);
            // the same file can be picked again
            event.target.value = "";
          }}
        />
        <span className="file-drop-label">{label}</span>
      </label>
      <span id={`${own}-hint`} className="file-drop-hint">
        {hint}
      </span>
      <span id={`${own}-error`} className="file-drop-error" role="alert">
        {message}
      </span>
    </div>
  );
}
