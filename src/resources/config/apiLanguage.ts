export const DEFAULT_API_LANGUAGE = "en";

const i18nToPokeApiLanguage: Record<string, string> = {
  en: "en",
  es: "es",
};

export function getApiLanguage(i18nLanguage?: string): string {
  if (!i18nLanguage) return DEFAULT_API_LANGUAGE;

  const normalized = i18nLanguage.split("-")[0];
  return i18nToPokeApiLanguage[i18nLanguage] ?? i18nToPokeApiLanguage[normalized] ?? DEFAULT_API_LANGUAGE;
}