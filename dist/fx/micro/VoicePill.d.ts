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
/** A microphone button that opens into a pill with a running waveform and the time. */
export declare function VoicePill({ recording, onStart, onStop, onCancel, level, disabled, className }: VoicePillProps): import("react").JSX.Element;
