import { useTranslation } from "react-i18next";
import "./HomeQuickActions.css";
import AppLink from "../../unit/TextComponents/AppLink";
import AppText from "../../unit/TextComponents/AppText";

function HomeQuickActions() {
  const { t } = useTranslation();

  return (
    <section className="quick-actions">
      <div className="quick-actions__grid">
        <AppLink to="/pokemon-list" className="quick-actions__card">
          <div className="quick-actions__media">
            <img
              src="/images/HomeQuickActions/pokemon-list.png"
              alt={t("Header.pokemon")}
              className="quick-actions__image"
            />
          </div>
          <AppText bold>{t("Header.pokemon")}</AppText>
        </AppLink>

        <AppLink to="/types" className="quick-actions__card">
          <div className="quick-actions__media">
            <img
              src="/images/HomeQuickActions/types.png"
              alt={t("Header.types")}
              className="quick-actions__image"
            />
          </div>
          <AppText bold>{t("Header.types")}</AppText>
        </AppLink>

        <AppLink to="/skills" className="quick-actions__card">
          <div className="quick-actions__media">
            <img
              src="/images/HomeQuickActions/skills.png"
              alt={t("Header.skills")}
              className="quick-actions__image"
            />
          </div>
          <AppText bold>{t("Header.skills")}</AppText>
        </AppLink>

        <AppLink to="/settings" className="quick-actions__card">
          <div className="quick-actions__media">
            <img
              src="/images/HomeQuickActions/settings.png"
              alt={t("Header.settings")}
              className="quick-actions__image"
            />
          </div>
          <AppText bold>{t("Header.settings")}</AppText>
        </AppLink>
      </div>
    </section>
  );
}

export default HomeQuickActions;