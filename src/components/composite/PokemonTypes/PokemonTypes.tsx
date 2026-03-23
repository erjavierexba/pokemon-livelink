import { useTranslation } from "react-i18next";
import AppHeader from "../../unit/TextComponents/AppHeader";
import AppText from "../../unit/TextComponents/AppText";
import "./PokemonTypes.css";

type PokemonTypesProps = {
  types: string[];
};

function getTypeClassName(type: string) {
  return `pokemon-types__badge pokemon-types__badge--${type.toLowerCase()}`;
}

function PokemonTypes({ types }: PokemonTypesProps) {
  const { t } = useTranslation();

  return (
    <article className="pokemon-types">
      <AppHeader level={2} className="pokemon-types__title">
        {t("PokemonDetail.types")}
      </AppHeader>

      <div className="pokemon-types__list">
        {types.map((type) => {
          const normalizedType = type.toLowerCase();

          return (
            <AppText
              key={type}
              bold
              className={getTypeClassName(normalizedType)}
            >
              {t(`PokemonTypes.type.${normalizedType}`, normalizedType)}
            </AppText>
          );
        })}
      </div>
    </article>
  );
}

export default PokemonTypes;