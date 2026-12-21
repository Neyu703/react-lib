import type { JSX } from "react";
import type { I18nController } from "./createI18n.js";
type Props<Language extends string> = {
    controller: I18nController<Language>;
    /** Accessible name of the group, in the current language. */
    label: string;
    /** Full name of each language, shown as tooltip; each in its own language ("Deutsch"). */
    names: Record<Language, string>;
    id?: string;
};
/** Short language codes as a segmented control: keyboard operable, the current language is `aria-pressed`. */
export declare function LanguageSwitcher<Language extends string>({ controller, label, names, id }: Props<Language>): JSX.Element;
export {};
