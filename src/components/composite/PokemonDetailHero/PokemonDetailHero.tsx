import PokemonCry from "../../unit/PokemonCry/PokemonCry";
import AppHeader from "../../unit/TextComponents/AppHeader";
import AppText from "../../unit/TextComponents/AppText";
import "./PokemonDetailHero.css";

type PokemonDetailHeroProps = {
  image: string;
  displayName: string;
  pokemonId: number;
  description: string;
  cry: string;
};

function PokemonDetailHero({
  image,
  displayName,
  pokemonId,
  description,
  cry,
}: PokemonDetailHeroProps) {
  return (
    <article className="pokemon-detail-hero">
      <div className="pokemon-detail-hero__image-wrapper">
        {image ? (
          <img
            src={image}
            alt={displayName}
            className="pokemon-detail-hero__image"
          />
        ) : (
          <div className="pokemon-detail-hero__image-placeholder">
            #{String(pokemonId).padStart(3, "0")}
          </div>
        )}
      </div>

      <div className="pokemon-detail-hero__content">
        <AppHeader level={2} className="pokemon-detail-hero__title">
          {displayName}
        </AppHeader>

        <AppText className="pokemon-detail-hero__description">
          {description}
        </AppText>

        <PokemonCry cry={cry} />
      </div>
    </article>
  );
}

export default PokemonDetailHero;