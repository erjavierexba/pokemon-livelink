export type ThemeOption = "light" | "dark";
export type LanguageOption = "en" | "es";

const THEME_KEY = "theme";
const LANGUAGE_KEY = "language";

export function getStoredTheme(): ThemeOption {
  const savedTheme = localStorage.getItem(THEME_KEY);
  return savedTheme === "dark" ? "dark" : "light";
}

export function setStoredTheme(theme: ThemeOption) {
  localStorage.setItem(THEME_KEY, theme);
}

export function applyTheme(theme: ThemeOption) {
  document.documentElement.setAttribute("data-theme", theme);
}

export function getStoredLanguage(): LanguageOption {
  const savedLanguage = localStorage.getItem(LANGUAGE_KEY);
  return savedLanguage === "es" ? "es" : "en";
}

export function setStoredLanguage(language: LanguageOption) {
  localStorage.setItem(LANGUAGE_KEY, language);
}