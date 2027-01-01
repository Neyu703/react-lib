// Language switch as a Segmented control; the controller and the labels come from the app (subpath ./i18n).
import type { JSX } from "react";
import { useTranslation } from "react-i18next";
import { Segmented } from "../web/inputs/Segmented.js";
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
export function LanguageSwitcher<Language extends string>({ controller, label, names, id = "language-switcher" }: Props<Language>): JSX.Element {
  const { i18n } = useTranslation();
  return (
    <div className="language-switcher">
      <Segmented
        id={id}
        label={label}
        value={i18n.language}
        options={controller.languages.map((language): [string, string, string] => [language, language.toUpperCase(), names[language]])}
        onPick={(language) => {
          if (controller.isLanguage(language)) void controller.setLanguage(language);
        }}
      />
    </div>
  );
}
