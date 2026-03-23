
import { useTranslation } from "react-i18next";
import PokemonLogo from "../../unit/PokemonLogo/PokemonLogo";
import AppLink from "../../unit/TextComponents/AppLink";
import "./HeaderDesktop.css";
import AppText from "../../unit/TextComponents/AppText";


function HeaderDesktop() {

  const { t } = useTranslation();
  return (
    <header className="main-header">
      <div className="main-header__content">
        <AppLink to="/" className="main-header__brand">
          <PokemonLogo size="x-small" title titlePosition="right" />
        </AppLink>

        <nav className="main-header__nav">
          <AppLink to="/pokemon-list"><AppText bold>{t("Header.pokemon")}</AppText></AppLink>
          <AppLink to="/types"><AppText bold>{t("Header.types")}</AppText></AppLink>
          <AppLink to="/skills"><AppText bold>{t("Header.skills")}</AppText></AppLink>
        </nav>
        <AppLink to="/settings" 
          className="main-header__icon-button" 
          aria-label="Settings"
        >
         ⚙️
        </AppLink>
      </div>
    </header>
  );
}

export default HeaderDesktop;