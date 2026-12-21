import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { reactLibHandlers } from "../../core/host.js";
import { effectiveMode, findPalette, paintPalette, paletteColors } from "./paint.js";
import { PALETTES, type Palette, type ThemeMode } from "./palettes.js";
import { useSystemDark } from "./useSystemDark.js";

/** Which palette colours the swatch shows: background, surface, accent, ok. */
const SWATCH_SLOTS = [0, 1, 5, 8];

export interface PaletteSelectProps {
  mode: ThemeMode;
  palette: string;
  onChange: (palette: string) => void;
  /** Own palette list; default `PALETTES`. */
  palettes?: readonly Palette[];
  /** The list opens below (`down`) or above (`up`) the button. */
  direction?: "down" | "up";
  /** Prefix of the button, e.g. "Palette: ". */
  buttonLabel?: string;
  /** Tooltip of the button and aria-label of the list. */
  title?: string;
  listLabel?: string;
  /** Note behind a palette that exists in the other mode only; gets the mode that is missing ("light" or "dark"). */
  onlyNote?: (missing: "light" | "dark") => string;
  /** Display names by id, for apps that show the palettes in their own language. */
  names?: Record<string, string>;
}

const defaultNote = (missing: "light" | "dark"): string =>
  `(${missing === "dark" ? "light" : "dark"} only)`;

/** Palette button with a list of swatches: hovering or focusing previews a palette, a click or Enter applies it and calls `saveTheme`, closing discards the preview. */
export function PaletteSelect({
  mode,
  palette,
  onChange,
  palettes = PALETTES,
  direction = "down",
  buttonLabel = "Palette: ",
  title = "Choose color palette (preview on hover)",
  listLabel = "Color palette",
  onlyNote = defaultNote,
  names = {},
}: PaletteSelectProps) {
  useSystemDark(); // the list shows the colours of the effective mode
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const resolved = effectiveMode(mode);
  const nameOf = (entry: Palette): string => names[entry.id] ?? entry.name;

  const close = (id: string = palette): void => {
    setOpen(false);
    paintPalette(id, mode, palettes); // discard the preview
  };
  const pick = (id: string): void => {
    onChange(id);
    reactLibHandlers().saveTheme({ mode, palette: id });
    close(id);
  };
  const optionOf = (target: EventTarget): HTMLElement | null =>
    (target as Element).closest<HTMLElement>("[data-palette]");

  useEffect(() => {
    if (!open) return undefined;
    const onClick = (event: MouseEvent): void => {
      if (!wrapper.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: globalThis.KeyboardEvent): void => {
      if (event.key === "Escape") {
        close();
        button.current?.focus();
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  });

  const preview = (event: { target: EventTarget }): void => {
    const id = optionOf(event.target)?.dataset.palette;
    if (id) paintPalette(id, mode, palettes);
  };
  const onKeyDown = (event: KeyboardEvent): void => {
    const option = optionOf(event.target);
    if (event.key === "Enter" && option?.dataset.palette) pick(option.dataset.palette);
    const sibling =
      event.key === "ArrowDown"
        ? option?.nextElementSibling
        : event.key === "ArrowUp"
          ? option?.previousElementSibling
          : null;
    if (sibling instanceof HTMLElement) {
      sibling.focus();
      event.preventDefault();
    }
  };

  return (
    <span className="palette-select" ref={wrapper}>
      <button
        className="palette-button"
        type="button"
        ref={button}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={title}
        onClick={() => (open ? close() : setOpen(true))}
      >
        {`${buttonLabel}${nameOf(findPalette(palette, palettes))} ▾`}
      </button>
      {open ? (
        <div
          className="palette-list"
          data-direction={direction}
          role="listbox"
          aria-label={listLabel}
          onMouseOver={preview}
          onFocus={preview}
          onMouseLeave={() => paintPalette(palette, mode, palettes)}
          onClick={(event) => {
            const id = optionOf(event.target)?.dataset.palette;
            if (id) pick(id);
          }}
          onKeyDown={onKeyDown}
        >
          {palettes.map((entry) => {
            const colors = paletteColors(entry, resolved, palettes);
            return (
              <div
                key={entry.id}
                className={`palette-option${entry.id === palette ? " current" : ""}`}
                role="option"
                aria-selected={entry.id === palette}
                tabIndex={0}
                data-palette={entry.id}
              >
                <span className="palette-swatch">
                  {SWATCH_SLOTS.map((slot) => (
                    <i key={slot} style={{ background: colors[slot] }} />
                  ))}
                </span>
                <span>
                  {nameOf(entry)}
                  {entry[resolved] ? null : (
                    <span className="palette-note"> {onlyNote(resolved)}</span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}
    </span>
  );
}
