import type { i18n as I18nInstance, Resource } from "i18next";
/** The part of localStorage the language choice needs, so tests can pass a plain object. */
export type LanguageStorage = Pick<Storage, "getItem" | "setItem">;
export type I18nOptions<Language extends string> = {
    /** One entry per language: `{ en: { translation: {...} } }`. */
    resources: Resource;
    defaultLanguage: Language;
    supportedLanguages: readonly Language[];
    /** localStorage key of the remembered choice. */
    storageKey: string;
    /** Called after init and on every language change, e.g. to set the document title. */
    onLanguageChange?: (language: Language) => void;
    /** Where the choice is kept; defaults to localStorage (undefined when the browser blocks site data). */
    storage?: () => LanguageStorage | undefined;
    /** Browser languages in order of preference; defaults to navigator.languages. */
    preferred?: () => readonly string[];
};
export type I18nController<Language extends string> = {
    i18n: I18nInstance;
    languages: readonly Language[];
    isLanguage: (value: unknown) => value is Language;
    /** Stored choice, else the first supported browser language, else the default. */
    detectLanguage: (stored: string | null, preferred: readonly string[]) => Language;
    /** Initialises i18next in the detected language (synchronous in effect: the resources are inline). */
    init: () => Promise<void>;
    /** Switches the language and remembers it. */
    setLanguage: (language: Language) => Promise<void>;
};
export declare function createI18n<Language extends string>(options: I18nOptions<Language>): I18nController<Language>;
