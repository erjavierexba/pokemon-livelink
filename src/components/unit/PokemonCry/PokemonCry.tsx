import { useTranslation } from "react-i18next";
import AppHeader from "../../unit/TextComponents/AppHeader";
import AppText from "../../unit/TextComponents/AppText";
import "./PokemonCry.css";

type PokemonCryProps = {
  cry: string;
};

function PokemonCry({ cry }: PokemonCryProps) {
  const { t } = useTranslation();

  return (
    <article className="pokemon-cry">
      <AppHeader level={2} className="pokemon-cry__title">
        {t("PokemonDetail.cry")}
      </AppHeader>

      {cry ? (
        <audio className="pokemon-cry__audio" controls preload="none">
          <source src={cry} type="audio/ogg" />
          {t("PokemonDetail.audioNotSupported")}
        </audio>
      ) : (
        <AppText className="pokemon-cry__empty">
          {t("PokemonDetail.noCry")}
        </AppText>
      )}
    </article>
  );
}

export default PokemonCry;