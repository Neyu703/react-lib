type Props = {
    /** Accessible name of the trash button. */
    label: string;
    onDelete: () => void;
    /** Text of the second click; leaving the button takes it back. */
    armedText?: string;
    className?: string;
};
/** Deletes on the second click: the first turns the icon into a question, leaving the button (or Escape) takes it back. */
export declare function DeleteButton({ label, onDelete, armedText, className }: Props): import("react").JSX.Element;
export {};
