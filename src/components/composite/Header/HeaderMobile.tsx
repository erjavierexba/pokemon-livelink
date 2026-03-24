import { useState } from "react";
import "./HeaderMobile.css";
import PokemonLogo from "../../unit/PokemonLogo/PokemonLogo";
import AppLink from "../../unit/TextComponents/AppLink";
import AppText from "../../unit/TextComponents/AppText";
import { useTranslation } from "react-i18next";


function HeaderMobile() {
  const [isOpen, setIsOpen] = useState(false);

  const { t } = useTranslation();
  const toggle = () => setIsOpen((prev) => !prev);
  const close = () => setIsOpen(false);

  return (
    <>
      <header className="main-header">
        <div className="main-header__content">
          <AppLink to="/" className="main-header__brand">
            <PokemonLogo size="x-small" />
          </AppLink>

          <button
            className="main-header__icon-button"
            onClick={toggle}
            aria-label="Menu"
          >
            ☰
          </button>
        </div>
      </header>

      {isOpen && <div className="overlay" onClick={close} />}

      <aside className={`drawer ${isOpen ? "open" : ""}`}>
        <div className="drawer__header">
          <AppText bold>Menú</AppText>
          <button onClick={close}>✕</button>
        </div>

        <nav className="drawer__nav">
          <AppLink to="/pokemon-list" onClick={close}>
            {t("Header.pokemon")}
          </AppLink>

          <AppLink to="/types" onClick={close}>
            {t("Header.types")}
          </AppLink>

          <AppLink to="/skills" onClick={close}>
            {t("Header.skills")}
          </AppLink>

          <AppLink to="/settings" onClick={close}> 
              {t("Header.settings")}
          </AppLink>
        </nav>
      </aside>
    </>
  );
}

export default HeaderMobile;