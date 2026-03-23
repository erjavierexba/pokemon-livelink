import { useState } from "react";
import { useTranslation } from "react-i18next";
import AppTitle from "../../unit/TextComponents/AppTittle";
import AppHeader from "../../unit/TextComponents/AppHeader";
import AppText from "../../unit/TextComponents/AppText";
import "./Settings.css";
import { type ThemeOption, type LanguageOption, getStoredTheme, getStoredLanguage, setStoredTheme, applyTheme, setStoredLanguage } from "../../../resources/config/preferences";
 

function Settings() {
  const { t, i18n } = useTranslation();

  const [theme, setTheme] = useState<ThemeOption>(getStoredTheme);
  const [language, setLanguage] = useState<LanguageOption>(getStoredLanguage);

  const handleThemeChange = (value: ThemeOption) => {
    setTheme(value);
    setStoredTheme(value);
    applyTheme(value);
  };

  const handleLanguageChange = (value: LanguageOption) => {
    setLanguage(value);
    setStoredLanguage(value);
    void i18n.changeLanguage(value);
  };

  return (
    <section className="settings-page">
      <div className="settings-page__header">
        <AppTitle>{t("Settings.title")}</AppTitle>
        <AppText className="settings-page__subtitle">
          {t("Settings.subtitle")}
        </AppText>
      </div>

      <article className="settings-page__card">
        <AppHeader level={2} className="settings-page__card-title">
          {t("Settings.preferences")}
        </AppHeader>

        <div className="settings-page__field">
          <label htmlFor="theme-select" className="settings-page__label">
            <AppText bold>{t("Settings.theme.label")}</AppText>
          </label>

          <select
            id="theme-select"
            className="settings-page__select"
            value={theme}
            onChange={(event) =>
              handleThemeChange(event.target.value as ThemeOption)
            }
          >
            <option value="light">{t("Settings.theme.light")}</option>
            <option value="dark">{t("Settings.theme.dark")}</option>
          </select>
        </div>

        <div className="settings-page__field">
          <label htmlFor="language-select" className="settings-page__label">
            <AppText bold>{t("Settings.language.label")}</AppText>
          </label>

          <select
            id="language-select"
            className="settings-page__select"
            value={language}
            onChange={(event) =>
              handleLanguageChange(event.target.value as LanguageOption)
            }
          >
            <option value="en">{t("Settings.language.english")}</option>
            <option value="es">{t("Settings.language.spanish")}</option>
          </select>
        </div>
      </article>
    </section>
  );
}

export default Settings;