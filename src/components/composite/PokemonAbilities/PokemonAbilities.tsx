import { useTranslation } from "react-i18next";
import AppHeader from "../../unit/TextComponents/AppHeader";
import AppText from "../../unit/TextComponents/AppText";
import "./PokemonAbilities.css";
import type { LocalizedPokemonAbility } from "../../../resources/services/pokemonService";

type PokemonAbilitiesProps = {
  abilities: LocalizedPokemonAbility[];
};

function PokemonAbilities({ abilities }: PokemonAbilitiesProps) {
  const { t } = useTranslation();

  return (
    <article className="pokemon-abilities">
      <AppHeader level={2} className="pokemon-abilities__title">
        {t("PokemonDetail.abilities")}
      </AppHeader>

      <ul className="pokemon-abilities__list">
        {abilities.map((ability) => (
          <li key={ability.name} className="pokemon-abilities__item">
            <div className="pokemon-abilities__item-header">
              <AppText bold className="pokemon-abilities__name">
                {ability.name}
              </AppText>
            </div>

            <AppText className="pokemon-abilities__description">
              {ability.description}
            </AppText>
          </li>
        ))}
      </ul>
    </article>
  );
}

export default PokemonAbilities;