// App-independent i18next setup (subpath ./i18n). It imports nothing from an app.
// The catalogs are bundled inline, so the first render is already translated. Browser language detection picks the
// first supported language ("de-AT" → "de"), the choice is kept in localStorage and mirrored in `<html lang>`.
import i18next from "i18next";
import { initReactI18next } from "react-i18next";
// Merely touching localStorage throws when the browser blocks site data; the choice is then just not remembered
function browserStorage() {
    try {
        return window.localStorage;
    }
    catch {
        return undefined;
    }
}
export function createI18n(options) {
    const { resources, defaultLanguage, supportedLanguages, storageKey, onLanguageChange, storage = browserStorage, preferred = () => navigator.languages } = options;
    const i18n = i18next.createInstance();
    const isLanguage = (value) => supportedLanguages.some((language) => language === value);
    function detectLanguage(stored, browserLanguages) {
        if (isLanguage(stored))
            return stored;
        for (const tag of browserLanguages) {
            const primary = tag.toLowerCase().split("-")[0];
            if (isLanguage(primary))
                return primary;
        }
        return defaultLanguage;
    }
    function readLanguage() {
        try {
            return detectLanguage(storage()?.getItem(storageKey) ?? null, preferred());
        }
        catch {
            return detectLanguage(null, preferred());
        }
    }
    function writeLanguage(language) {
        try {
            storage()?.setItem(storageKey, language);
        }
        catch {
            // see readLanguage
        }
    }
    function applied(language) {
        document.documentElement.lang = language;
        if (isLanguage(language))
            onLanguageChange?.(language);
    }
    async function init() {
        i18n.on("languageChanged", applied);
        await i18n.use(initReactI18next).init({
            lng: readLanguage(),
            fallbackLng: defaultLanguage,
            supportedLngs: [...supportedLanguages],
            resources,
            initAsync: false,
            // Flat keys with dots ("header.truncated.title"); values are rendered as text by React, not as HTML
            keySeparator: false,
            nsSeparator: false,
            interpolation: { escapeValue: false },
        });
        applied(i18n.language);
    }
    async function setLanguage(language) {
        writeLanguage(language);
        await i18n.changeLanguage(language);
    }
    return { i18n, languages: supportedLanguages, isLanguage, detectLanguage, init, setLanguage };
}
