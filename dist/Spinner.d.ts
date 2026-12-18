type Props = {
    /** Accessible name of the spinner; German default like the rest of the lib. */
    label?: string;
    /** Small variant for inline use next to text. */
    small?: boolean;
};
/** A rotating ring that says it is busy. Motion follows `--motion`, so the app's motion settings apply. */
export declare function Spinner({ label, small }: Props): import("react").JSX.Element;
export {};
