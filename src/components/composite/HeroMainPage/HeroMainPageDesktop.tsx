import { useTranslation } from "react-i18next";
import PokemonLogo from "../../unit/PokemonLogo/PokemonLogo";
import AppHeader from "../../unit/TextComponents/AppHeader";
import AppTrans from "../../unit/TextComponents/AppTrans";
import "./HeroMainPageDesktop.css";

function HeroMainPageDesktop() {

  const { t } = useTranslation();
  return (
    <section className="hero-main-page-desktop">
      <div className="hero-main-page-desktop__content">
        <div className="hero-main-page-desktop__top">
          <div className="hero-main-page-desktop__logo-block">
            <div className="hero-main-page-desktop__logo-entry">
              <PokemonLogo size="large" title titlePosition="right" velocity={18} />
            </div>

            <div className="hero-main-page-desktop__intro">
              <AppTrans i18nKey="Hero.intro" textProps={{ className: "text-dark" }} />
            </div>
          </div>

          <div className="hero-main-page-desktop__title-block">
            <AppHeader level={1} className="hero-main-page-desktop__title text-dark">
              {t("Hero.tittle")}
            </AppHeader>
          </div>
        </div>

        <div className="hero-main-page-desktop__visual">
          <img
            src="/images/Hero/MegaLucario.png"
            alt="Mega Lucario"
            className="hero-main-page-desktop__lucario"
          />
        </div>
      </div>
    </section>
  );
}

export default HeroMainPageDesktop;