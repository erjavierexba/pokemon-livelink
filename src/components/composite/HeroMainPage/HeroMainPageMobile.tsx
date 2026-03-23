import { useTranslation } from "react-i18next";
import PokemonLogo from "../../unit/PokemonLogo/PokemonLogo";
import AppHeader from "../../unit/TextComponents/AppHeader";
import AppTrans from "../../unit/TextComponents/AppTrans";
import "./HeroMainPageMobile.css";

function HeroMainPageMobile() {

  const { t } = useTranslation();
  return (
    <section className="hero-main-page-mobile">
      <div className="hero-main-page-mobile__content">
        <div className="hero-main-page-mobile__logo-entry">
          <PokemonLogo size="medium" title titlePosition="bottom" velocity={18} />
        </div>

        <div className="hero-main-page-mobile__title-block">
          <AppHeader level={2} className="hero-main-page-mobile__title text-dark">
            {t("Hero.tittle")}
          </AppHeader>
        </div>

        <div className="hero-main-page-mobile__intro">
          <AppTrans i18nKey="Hero.intro" textProps={{ className: "text-dark" }} />
        </div>
      </div>
    </section>
  );
}

export default HeroMainPageMobile;