import { useEffect, useRef, useState, type CSSProperties } from "react";

import { classes } from "../motion.js";
import { Check, Cross, Mic } from "./icons.js";

export type VoicePillProps = {
  recording: boolean;
  onStart: () => void;
  /** Finish and keep the recording. */
  onStop: () => void;
  onCancel: () => void;
  /** Current loudness from 0 to 1; your recorder measures it. */
  level?: number;
  disabled?: boolean;
  className?: string;
};

const BARS = 24;
const SAMPLE_MS = 90;

/** A microphone button that opens into a pill with a running waveform and the time. */
export function VoicePill({ recording, onStart, onStop, onCancel, level = 0, disabled, className }: VoicePillProps) {
  const latest = useRef(level);
  latest.current = level;
  const [wave, setWave] = useState<number[]>([]);
  const [samples, setSamples] = useState(0);

  useEffect(() => {
    if (!recording) return undefined;
    setWave([]);
    setSamples(0);
    const timer = setInterval(() => {
      setWave((bars) => [...bars.slice(1 - BARS), Math.min(1, Math.max(0, latest.current))]);
      setSamples((count) => count + 1);
    }, SAMPLE_MS);
    return () => clearInterval(timer);
  }, [recording]);

  const seconds = Math.floor((samples * SAMPLE_MS) / 1000);
  return (
    <div className={classes("fx-voice", className)} data-recording={recording || undefined}>
      {recording ? (
        <>
          <button type="button" className="fx-voice-cancel fx-plain" aria-label="Aufnahme verwerfen" title="Aufnahme verwerfen" onClick={onCancel}>
            <Cross />
          </button>
          <span className="fx-voice-wave" aria-hidden="true">
            {Array.from({ length: BARS }, (_, at) => (
              <i key={at} style={{ "--fx-level": wave[wave.length - BARS + at] ?? 0 } as CSSProperties} />
            ))}
          </span>
          <span className="fx-voice-time" role="timer">
            {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
          </span>
        </>
      ) : null}
      <button
        type="button"
        className="fx-voice-main fx-plain"
        aria-label={recording ? "Aufnahme beenden" : "Sprechen"}
        title={recording ? "Aufnahme beenden" : "Sprechen"}
        disabled={disabled}
        onClick={recording ? onStop : onStart}
      >
        {recording ? <Check /> : <Mic />}
      </button>
    </div>
  );
}
