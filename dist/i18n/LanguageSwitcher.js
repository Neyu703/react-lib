import { jsx as _jsx } from "react/jsx-runtime";
import { useTranslation } from "react-i18next";
import { Segmented } from "../web/inputs/Segmented.js";
/** Short language codes as a segmented control: keyboard operable, the current language is `aria-pressed`. */
export function LanguageSwitcher({ controller, label, names, id = "language-switcher" }) {
    const { i18n } = useTranslation();
    return (_jsx("div", { className: "language-switcher", children: _jsx(Segmented, { id: id, label: label, value: i18n.language, options: controller.languages.map((language) => [language, language.toUpperCase(), names[language]]), onPick: (language) => {
                if (controller.isLanguage(language))
                    void controller.setLanguage(language);
            } }) }));
}
