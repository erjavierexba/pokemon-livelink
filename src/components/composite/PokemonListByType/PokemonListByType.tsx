import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePokemonListByType } from "../../../resources/hooks/usePokemonListByType";
import AppText from "../../unit/TextComponents/AppText";
import AppTitle from "../../unit/TextComponents/AppTittle";
import PokemonCard from "../../unit/PokemonCard/PokemonCard";
import "./PokemonListByType.css";

const POKEMON_TYPES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
] as const;

function getTypeClassName(type: string) {
  return `pokemon-list-by-type__type pokemon-list-by-type__type--${type}`;
}

function PokemonListByType() {
  const { t } = useTranslation();
  const [selectedType, setSelectedType] = useState("");

  const hasSelectedType = selectedType !== "";

  const { data, isLoading, isError, error } =
    usePokemonListByType(selectedType);

  const typeOptions = useMemo(
    () =>
      POKEMON_TYPES.map((type) => ({
        value: type,
        label: t(`PokemonTypes.type.${type}`, type),
      })),
    [t],
  );

  const handleTypeClick = (type: string) => {
    setSelectedType((prev) => (prev === type ? "" : type));
  };

  return (
    <section className="pokemon-list-by-type">
      <div className="pokemon-list-by-type__header">
        <AppTitle>{t("PokemonTypes.title")}</AppTitle>
        <AppText className="pokemon-list-by-type__subtitle">
          {t("PokemonTypes.subtitle")}
        </AppText>
      </div>

      <div className="pokemon-list-by-type__types">
        {typeOptions.map((type) => {
          const isSelected = selectedType === type.value;
          const isDimmed = hasSelectedType && !isSelected;

          return (
            <button
              key={type.value}
              type="button"
              className={[
                getTypeClassName(type.value),
                isSelected && "pokemon-list-by-type__type--selected",
                isDimmed && "pokemon-list-by-type__type--dimmed",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => handleTypeClick(type.value)}
              aria-pressed={isSelected}
            >
              {type.label}
            </button>
          );
        })}
      </div>

      {!hasSelectedType && (
        <AppText className="pokemon-list-by-type__state">
          {t("PokemonTypes.initialState")}
        </AppText>
      )}

      {hasSelectedType && isError && (
        <AppText className="pokemon-list-by-type__state pokemon-list-by-type__state--error">
          {t("PokemonTypes.error", {
            message:
              error instanceof Error
                ? error.message
                : t("PokemonTypes.unknownError"),
          })}
        </AppText>
      )}

      {hasSelectedType && !isError && isLoading && (
        <AppText className="pokemon-list-by-type__state">
          {t("PokemonTypes.loading")}
        </AppText>
      )}

      {hasSelectedType && !isError && !isLoading && data && data.length === 0 && (
        <AppText className="pokemon-list-by-type__state">
          {t("PokemonTypes.empty")}
        </AppText>
      )}

      {hasSelectedType && !isError && data && data.length > 0 && (
        <>
          <div className="pokemon-list-by-type__result-header">
            <AppText className="pokemon-list-by-type__count">
              {t("PokemonTypes.resultCount", {
                count: data.length,
                type: t(`PokemonTypes.type.${selectedType}`, selectedType),
              })}
            </AppText>
          </div>

          <div className="pokemon-list-by-type__grid">
            {data.map((pokemon) => (
              <PokemonCard
                key={pokemon.id}
                id={pokemon.id}
                displayName={pokemon.displayName}
                image={pokemon.image}
                types={pokemon.types}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default PokemonListByType;