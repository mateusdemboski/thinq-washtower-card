import en from "./en.json";
import ptBR from "./pt-BR.json";

export type TranslationKey = keyof typeof en;
export type Localize = (key: TranslationKey, values?: Record<string, string>) => string;

// Region-specific files first, then a fallback for the whole language.
const LANGUAGES: Record<string, Partial<Record<TranslationKey, string>>> = {
  en,
  "pt-BR": ptBR,
  pt: ptBR,
};

export function hasTranslation(key: string): key is TranslationKey {
  return key in en;
}

export function createLocalize(language: string): Localize {
  const strings = LANGUAGES[language] ?? LANGUAGES[language.split("-")[0] ?? ""] ?? en;
  return (key, values = {}) =>
    (strings[key] ?? en[key]).replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
}
