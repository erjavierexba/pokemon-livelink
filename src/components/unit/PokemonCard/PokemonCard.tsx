import { useTranslation } from "react-i18next";
import AppCard from "../../unit/AppCard/AppCard";
import AppHeader from "../../unit/TextComponents/AppHeader";
import AppLink from "../../unit/TextComponents/AppLink";
import AppText from "../../unit/TextComponents/AppText";
import "./PokemonCard.css";

type PokemonCardProps = {
  id: number;
  displayName: string;
  image?: string;
  types: string[];
};

function getTypeClassName(type: string) {
  return `pokemon-card__type pokemon-card__type--${type}`;
}

function PokemonCard({ id, displayName, image, types }: PokemonCardProps) {
  const { t } = useTranslation();

  return (
    <AppLink to={`/pokemon-details/${id}`} className="pokemon-card__link">
      <AppCard variant="primary" className="pokemon-card">
        <AppText className="pokemon-card__id">
          {t("PokemonList.cardId", {
            id: String(id).padStart(3, "0"),
          })}
        </AppText>

        {image && (
          <img
            src={image}
            alt={t("PokemonList.imageAlt", { name: displayName })}
            className="pokemon-card__image"
          />
        )}

        <AppHeader level={3} className="pokemon-card__name">
          {displayName}
        </AppHeader>

        <div className="pokemon-card__types">
          {types.map((type) => {
            
            const normalizedType = type.toLowerCase();
            return   <AppText
              key={type}
              bold
              className={getTypeClassName(type)}
            >
              {t(`PokemonTypes.type.${normalizedType}`, normalizedType)}
            </AppText>
          }
          )}
        </div>
      </AppCard>
    </AppLink>
  );
}

export default PokemonCard;