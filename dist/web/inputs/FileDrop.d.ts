import { type ReactNode } from "react";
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
export declare function acceptsFile(file: Pick<File, "name" | "type">, accept?: string): boolean;
/** A surface to pick files by click or keyboard, or to drop them on. The file input inside does the native part. */
export declare function FileDrop({ label, onFiles, accept, multiple, hint, error, disabled, busy, id, className, wrongTypeText, tooManyText, }: FileDropProps): import("react").JSX.Element;
